"use client";

import React, { useMemo } from 'react';

interface TransactionSankeyProps {
  incoming: Array<{ tag: string; ratio: number; volume: string }>;
  outgoing: Array<{ tag: string; ratio: number; volume: string }>;
}

export function TransactionSankey({ incoming = [], outgoing = [] }: TransactionSankeyProps) {
  const options = useMemo(() => {
    const parseVolume = (volStr: string) => {
      return parseFloat(volStr.replace(/[^\d.-]/g, "")) || 0;
    };

    const formatCurrency = (num: number) => {
      if (num === 0) return "$0.00";
      if (Math.abs(num) >= 1000000) {
        return "$" + (Math.abs(num) / 1000000).toFixed(3) + "M";
      } else if (Math.abs(num) >= 1000) {
        return "$" + (Math.abs(num) / 1000).toFixed(1) + "K";
      }
      return "$" + Math.abs(num).toFixed(4); // For very small numbers like 0.0005
    };

    const formatLabel = (key: string) => {
      return key
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
    };

    const SVG_WIDTH = 826;
    const SVG_HEIGHT = 400;
    const FLOW_HEIGHT = 320;
    const START_Y = 40;
    const GAP = 4;

    const LEFT_X = 180;
    const CENTER_IN_X = 385;
    const CENTER_OUT_X = 441; // 423 + 18
    const RIGHT_X = 646;

    const palette = [
      '#be123c', '#e11d48', '#6b7280', '#a16207', '#2563eb', '#16a34a', '#d97706', '#9333ea', '#db2777'
    ];

    const generatePath = (x1: number, y1Top: number, y1Bot: number, x2: number, y2Top: number, y2Bot: number) => {
      const dX = x2 - x1;
      const cp1x = x1 + dX * 0.4;
      const cp2x = x1 + dX * 0.6;
      return `M ${x1},${y1Top} C ${cp1x},${y1Top} ${cp2x},${y2Top} ${x2},${y2Top} L ${x2},${y2Bot} C ${cp2x},${y2Bot} ${cp1x},${y1Bot} ${x1},${y1Bot} Z`;
    };

    const inData = incoming.map(i => ({ ...i, val: parseVolume(i.volume) })).filter(i => i.val > 0).sort((a, b) => b.val - a.val);
    const outData = outgoing.map(i => ({ ...i, val: parseVolume(i.volume) })).filter(i => i.val > 0).sort((a, b) => b.val - a.val);

    const totalIn = inData.reduce((acc, curr) => acc + curr.val, 0);
    const totalOut = outData.reduce((acc, curr) => acc + curr.val, 0);

    const calcFlows = (data: typeof inData, total: number, isIncoming: boolean) => {
      if (data.length === 0) return [];
      
      const N = data.length;
      let minH = Math.min(28, (FLOW_HEIGHT - (N - 1) * GAP) / N);
      minH = Math.max(minH, 1);
      const totalFlex = Math.max(0, FLOW_HEIGHT - (N - 1) * GAP - N * minH);

      let currentDistributedY = START_Y;
      let currentProportionalY = START_Y;

      return data.map((item, idx) => {
        const hDistributed = minH + (total === 0 ? 0 : (item.val / total) * totalFlex);
        const hProportional = total === 0 ? 0 : (item.val / total) * FLOW_HEIGHT;

        const yTopDist = currentDistributedY;
        const yBotDist = yTopDist + hDistributed;
        
        const yTopProp = currentProportionalY;
        const yBotProp = yTopProp + hProportional;

        currentDistributedY = yBotDist + GAP;
        currentProportionalY = yBotProp; // No gaps

        return {
          item,
          yTopDist,
          yBotDist,
          yTopProp,
          yBotProp,
          color: palette[idx % palette.length],
          labelTitle: formatLabel(item.tag),
          labelVal: `+${formatCurrency(item.val)}`
        };
      });
    };

    const inFlows = calcFlows(inData, totalIn, true);
    const outFlows = calcFlows(outData, totalOut, false);

    return { inFlows, outFlows, SVG_WIDTH, SVG_HEIGHT, START_Y, FLOW_HEIGHT, LEFT_X, CENTER_IN_X, CENTER_OUT_X, RIGHT_X, generatePath };
  }, [incoming, outgoing]);

  const { inFlows, outFlows, SVG_WIDTH, SVG_HEIGHT, START_Y, FLOW_HEIGHT, LEFT_X, CENTER_IN_X, CENTER_OUT_X, RIGHT_X, generatePath } = options;

  return (
    <div className="w-full flex justify-center items-center py-4">
      <div className="w-full overflow-x-auto relative flex justify-center">
        <svg width={SVG_WIDTH} height={SVG_HEIGHT} style={{ background: 'none' }} viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}>
          <g className="incoming-flows">
            {inFlows.map((flow, idx) => (
              <path
                key={`in-${idx}`}
                d={generatePath(LEFT_X, flow.yTopDist, flow.yBotDist, CENTER_IN_X, flow.yTopProp, flow.yBotProp)}
                fill={flow.color}
                fillOpacity="0.7"
                className="transition-all duration-200 hover:fill-opacity-100 cursor-pointer"
              >
                <title>{`${flow.labelTitle}: ${flow.labelVal}`}</title>
              </path>
            ))}
          </g>

          <g className="outgoing-flows">
            {outFlows.map((flow, idx) => (
              <path
                key={`out-${idx}`}
                d={generatePath(CENTER_OUT_X, flow.yTopProp, flow.yBotProp, RIGHT_X, flow.yTopDist, flow.yBotDist)}
                fill={flow.color}
                fillOpacity="0.7"
                className="transition-all duration-200 hover:fill-opacity-100 cursor-pointer"
              >
                <title>{`${flow.labelTitle}: ${flow.labelVal}`}</title>
              </path>
            ))}
          </g>

          <rect x={CENTER_IN_X} y={START_Y} width="18" height={FLOW_HEIGHT} fill="#dc2626" rx="3" />
          <rect x={CENTER_OUT_X - 18} y={START_Y} width="18" height={FLOW_HEIGHT} fill="#dc2626" rx="3" />

          <g className="left-labels">
            {inFlows.map((flow, idx) => (
              <g key={`l-label-${idx}`}>
                <text x={LEFT_X - 8} y={flow.yTopDist + (flow.yBotDist - flow.yTopDist) / 2 - 2} textAnchor="end" className="fill-slate-800" style={{ fontSize: '11px', fontWeight: 500 }}>
                  {flow.labelTitle}
                </text>
                <text x={LEFT_X - 8} y={flow.yTopDist + (flow.yBotDist - flow.yTopDist) / 2 + 12} textAnchor="end" className="fill-slate-500" style={{ fontSize: '10px' }}>
                  {flow.labelVal}
                </text>
              </g>
            ))}
          </g>

          <g className="right-labels">
            {outFlows.map((flow, idx) => (
              <g key={`r-label-${idx}`}>
                <text x={RIGHT_X + 8} y={flow.yTopDist + (flow.yBotDist - flow.yTopDist) / 2 - 2} textAnchor="start" className="fill-slate-500" style={{ fontSize: '10px' }}>
                  {flow.labelVal}
                </text>
                <text x={RIGHT_X + 8} y={flow.yTopDist + (flow.yBotDist - flow.yTopDist) / 2 + 12} textAnchor="start" className="fill-slate-800" style={{ fontSize: '11px', fontWeight: 500 }}>
                  {flow.labelTitle}
                </text>
              </g>
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
