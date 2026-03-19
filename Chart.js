import { useEffect, useRef } from "react";
import { createChart } from "lightweight-charts";

function Chart({ trades }) {
  const chartRef = useRef(null);

  useEffect(() => {
    if (!chartRef.current) return;

    // 🔥 CREATE CHART
    const chart = createChart(chartRef.current, {
      width: chartRef.current.clientWidth,
      height: 300,
      layout: {
        background: { color: "#0d1117" },
        textColor: "#ffffff",
      },
      grid: {
        vertLines: { color: "#222" },
        horzLines: { color: "#222" },
      },
    });

    // 🔥 CANDLE SERIES
    const candleSeries = chart.addCandlestickSeries({
      upColor: "#26a69a",
      downColor: "#ef5350",
      borderVisible: false,
      wickUpColor: "#26a69a",
      wickDownColor: "#ef5350",
    });

    // 🧠 CONVERT TRADES → OHLC
    const candles = [];
    const interval = 1; // group every 5 trades = 1 candle

    for (let i = 0; i < trades.length; i += interval) {
      const chunk = trades.slice(i, i + interval);

      if (chunk.length === 0) continue;

      const prices = chunk.map((t) => t.price);

      candles.push({
        time: Math.floor(Date.now() / 1000) + i,
        open: prices[0],
        high: Math.max(...prices),
        low: Math.min(...prices),
        close: prices[prices.length - 1],
      });
    }

    candleSeries.setData(candles);

    // 🔥 RESIZE SUPPORT
    const handleResize = () => {
      if (chartRef.current) {
        chart.applyOptions({
          width: chartRef.current.clientWidth,
        });
      }
    };

    window.addEventListener("resize", handleResize);

    // 🧹 CLEANUP
    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, [trades]);

  return (
    <div
      ref={chartRef}
      style={{
        width: "100%",
        height: "300px",
      }}
    />
  );
}

export default Chart;