import React, { useEffect, useState } from "react";
import ReactECharts from "echarts-for-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import './styles/copied-graph2.css';

// Define a central color palette for all charts
const COLOR_PALETTE = [
  "#2d2850", // Dark Purple
  "#4664f0", // Blue
  "#730ab4", // Bright Purple
  "#3c0aa0", // Deep Purple
  "#ebdcdc", // Light Gray
  "#820064", // Deep Pink
  "#dc0069", // Bright Pink
  "#6e0028", // Maroon
  "#EEF2F6", // Light Blue
  "#2d2850", // Dark Purple (repeat for larger datasets)
  "#4664f0", // Blue (repeat)
  "#730ab4", // Bright Purple (repeat)
  "#3c0aa0", // Deep Purple (repeat)
  "#ebdcdc", // Light Gray (repeat)
];

// Bar chart specific colors
const BAR_COLORS = {
  vertical: [
    "#2d2850", // Dark Purple
    "#4664f0", // Blue
    "#730ab4", // Bright Purple
    "#3c0aa0", // Deep Purple
    "#dc0069", // Bright Pink
    "#820064", // Deep Pink
  ],
  horizontal: [
    "#4664f0", // Blue
    "#2d2850", // Dark Purple
    "#730ab4", // Bright Purple
    "#dc0069", // Bright Pink
    "#820064", // Deep Pink
    "#6e0028", // Maroon
  ]
};

// Fix Leaflet default icon issue
if (typeof window !== 'undefined') {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
    iconUrl: require("leaflet/dist/images/marker-icon.png"),
    shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
  });
}

// LeafletMap component
const LeafletMap = ({ data }: { data: any }) => {
  // Calculate center and zoom based on markers
  const getMapSettings = (markers: any[]) => {
    if (!markers || markers.length === 0) {
      return {
        center: [0, 0] as [number, number],
        zoom: 2 // Default world view
      };
    }

    // Calculate bounds
    const lats = markers.map(m => m.latitude);
    const lngs = markers.map(m => m.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    // Calculate center
    const center: [number, number] = [
      (minLat + maxLat) / 2,
      (minLng + maxLng) / 2
    ];

    // Calculate appropriate zoom level
    const latDiff = maxLat - minLat;
    const lngDiff = maxLng - minLng;
    const maxDiff = Math.max(latDiff, lngDiff);
    
    // Rough zoom calculation - adjust these values as needed
    let zoom = 10;
    if (maxDiff > 20) zoom = 4;
    else if (maxDiff > 10) zoom = 5;
    else if (maxDiff > 5) zoom = 6;
    else if (maxDiff > 2) zoom = 7;
    else if (maxDiff > 1) zoom = 8;
    else if (maxDiff > 0.5) zoom = 9;

    return { center, zoom };
  };

  // Handle multiple data structures
  const getMarkers = () => {
    if (data.locations) {
      return data.locations.map((loc: any, index: number) => {
        // Handle the new structure with site_code and capacity
        if (loc.site_code) {
          return {
            id: index,
            name: loc.site_code,
            latitude: loc.latitude,
            longitude: loc.longitude,
            markerSize: 10,
            color: "#3A6EA5",
            capacity: loc.capacity,
          };
        }
        // Handle the old locations structure
        return {
          id: index,
          name: loc.name,
          latitude: loc.lat || loc.latitude,
          longitude: loc.lon || loc.longitude,
          markerSize: 10,
          color: "#3A6EA5",
        };
      });
    } else if (data.regions) {
      return data.regions.map((region: any, index: number) => ({
        id: index,
        name: region.name,
        latitude: region.latitude,
        longitude: region.longitude,
        markerSize: region.markerSize || 10,
        color: region.color || "#3A6EA5",
        locations: region.locations,
      }));
    }
    return [];
  };

  const markers = getMarkers();
  const { center, zoom } = getMapSettings(markers);

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height: "400px", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {markers.map((marker) => (
        <Marker
          key={marker.id}
          position={[marker.latitude, marker.longitude]}
          icon={L.divIcon({
            className: "custom-marker",
            html: `<div style="background-color: ${marker.color}; width: ${marker.markerSize}px; height: ${marker.markerSize}px; border-radius: 50%; border: 2px solid white;"></div>`,
            iconSize: [marker.markerSize, marker.markerSize],
            iconAnchor: [marker.markerSize / 2, marker.markerSize / 2],
          })}
        >
          <Popup>
            <div style={{ padding: "5px" }}>
              <strong>{marker.name}</strong>
              {marker.capacity && (
                <>
                  <br />
                  <span>Capacity: {marker.capacity} kW</span>
                </>
              )}
              {marker.locations && (
                <>
                  <br />
                  <span>Locations: {marker.locations}</span>
                </>
              )}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

const getPalette = (count: number) => {
  // Return enough colors for the count, cycling if needed
  const palette = [];
  for (let i = 0; i < count; i++) {
    palette.push(COLOR_PALETTE[i % COLOR_PALETTE.length]);
  }
  return palette;
};

interface DynamicGraphsProps {
  visualData: any;
}

// Wrap the entire Graphs component with React.memo
const DynamicGraphs = React.memo(({ visualData }: DynamicGraphsProps) => {
  const [dashboardData, setDashboardData] = useState<{ kpis: any[]; charts: any[] }>({ kpis: [], charts: [] });
  
  useEffect(() => {
    console.log('🎨 DynamicGraphs received visualData:', visualData);
    
    if (!visualData) {
      console.warn('⚠️ DynamicGraphs: visualData is null/undefined');
      return;
    }

    try {
      const visuals = visualData;

      if (visualData.kpis) {
        console.log('📊 Setting dashboard data with kpis');
        setDashboardData({
          kpis: visuals.kpis || [],
          charts: visuals.charts || [],
        });
      } else {
        console.log('📊 Setting dashboard data with pis');
        setDashboardData({
          kpis: visuals.pis || [],
          charts: visuals.charts || [],
        });
      }
      
      console.log('✅ Dashboard data set:', {
        kpis: dashboardData.kpis.length,
        charts: dashboardData.charts.length
      });
    } catch (error) {
      console.error("❌ Error parsing visualData string:", error);
    }
  }, [visualData]);

  const renderChartsInRows = (charts: any[]) => {
    console.log('📊 renderChartsInRows called with charts:', charts?.length);
    
    // Filter out only truly invalid charts (missing structure)
    const validCharts = charts.filter((chart) => {
      if (!chart || !chart.data) {
        console.warn(
          `Chart skipped: Missing chart or data`,
          chart?.title || "Untitled Chart"
        );
        return false;
      }

      // Allow charts even with empty data (API sends chart suggestions)
      console.log('✅ Chart valid:', chart.title);
      return true;
    });

    console.log('📊 Valid charts count:', validCharts.length);

    const rows = [];
    for (let i = 0; i < validCharts.length; i += 2) {
      const rowCharts = validCharts.slice(i, i + 2);
      rows.push(
        <div
          className="row chart-row"
          key={i}
          style={{ gap: "0.9%", marginBottom: "0px", display: "flex" }}
        >
          {rowCharts.length === 1 ? (
            <div className="single-chart" key={i} style={{ width: "100%" }}>
              {renderChartCard(rowCharts[0])}
            </div>
          ) : (
            rowCharts.map((chart, idx) => renderChartCard(chart, idx))
          )}
        </div>
      );
    }
    console.log('📊 Returning rows:', rows.length);
    return rows;
  };

  // Helper function to check if chart has data
  const hasChartData = (chart: any): boolean => {
    const { data, type } = chart;
    
    if (type === 'pie' || type === 'donut') {
      return data.labels?.length > 0 && data.values?.length > 0;
    }
    
    if (type === 'gauge') {
      return data.value !== undefined && data.value !== null;
    }
    
    if (type === 'radar') {
      return (data.categories?.length > 0 || data.labels?.length > 0) && data.values?.length > 0;
    }
    
    if (type === 'bubble') {
      return data.x?.length > 0 && data.y?.length > 0 && data.size?.length > 0;
    }
    
    if (type === 'treemap' || type === 'funnel') {
      return data.labels?.length > 0 && data.values?.length > 0;
    }
    
    if (type === 'heatmap') {
      return data.x?.length > 0 && data.y?.length > 0 && data.z?.length > 0;
    }
    
    // For bar, line, area, scatter, stacked_bar, horizontal_bar
    if (data.x?.length > 0 || data.y) {
      if (Array.isArray(data.y)) {
        return data.y.length > 0;
      } else if (typeof data.y === 'object') {
        return Object.values(data.y).some(arr => Array.isArray(arr) && arr.length > 0);
      }
    }
    
    return false;
  };

  // Helper function to render individual chart cards with error handling
  const renderChartCard = (chart: any, idx = 0) => {
    console.log(`📊 Rendering chart card: ${chart?.title || 'NO TITLE'}, idx: ${idx}`, chart);
    
    if (!chart) {
      console.error('❌ Chart is null/undefined!');
      return <div>ERROR: Chart is null</div>;
    }
    
    try {
      const chartHasData = hasChartData(chart);
      console.log(`   Chart "${chart.title}" has data: ${chartHasData}`);
      
      return (
        <div
          className="chart-card"
          key={`chart-${idx}-${chart.title}`}
          style={{
            boxShadow: "0 4px 16px rgba(30,77,120,0.10)",
            border: "1.5px solid #EBF2FA",
            borderRadius: 12,
            background: "#fff",
            marginBottom: 24,
            overflow: "hidden",
            width: "100%",
            padding: "16px"
          }}
        >
          <div
            style={{
              fontWeight: 600,
              fontSize: 18,
              color: "#2d2850",
              marginBottom: 12,
              textAlign: "center",
              letterSpacing: 0.2,
            }}
          >
            {chart.title}
          </div>
          <div style={{ position: "relative", width: "100%", height: "400px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {!chartHasData ? (
              <div style={{
                textAlign: "center",
                color: "#999",
                padding: "40px",
              }}>
                <div style={{ fontSize: "48px", marginBottom: "16px" }}>📊</div>
                <div style={{ fontSize: "16px", fontWeight: 500, color: "#666" }}>
                  No Data Available
                </div>
                <div style={{ fontSize: "13px", color: "#999", marginTop: "8px" }}>
                  This chart will display once data becomes available
                </div>
                {chart.probability && (
                  <div style={{ fontSize: "12px", color: "#999", marginTop: "12px" }}>
                    Chart Relevance: {(chart.probability * 100).toFixed(0)}%
                  </div>
                )}
              </div>
            ) : (
              (() => {
                try {
                  if (chart.type === "map") {
                    return <LeafletMap data={chart.data} />;
                  } else {
                    return (
                      <ReactECharts
                        option={getEChartOption(chart)}
                        style={{ height: "100%", width: "100%" }}
                        opts={{ renderer: "canvas" }}
                      />
                    );
                  }
                } catch (error) {
                  console.error(
                    `Failed to render chart "${chart.title}":`,
                    error
                  );
                  return (
                    <div style={{ textAlign: "center", color: "#999", padding: "40px" }}>
                      <div>Unable to render chart</div>
                    </div>
                  );
                }
              })()
            )}
          </div>
        </div>
      );
    } catch (error) {
      console.error(`❌ Chart card rendering failed for "${chart.title}":`, error);
      return (
        <div style={{
          padding: "20px",
          background: "#ffe6e6",
          border: "2px solid #ff0000",
          borderRadius: "8px",
          margin: "10px"
        }}>
          <h3>Error rendering chart: {chart.title}</h3>
          <pre>{String(error)}</pre>
        </div>
      );
    }
  };

  const splitIntoChunks = (arr: any[], chunkSize: number) => {
    const result = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      result.push(arr.slice(i, i + chunkSize));
    }
    return result;
  };

  const kpiChunks = splitIntoChunks(dashboardData.kpis, 4);
  const getRowClass = () => {
    const kpiCount = dashboardData.kpis.length;
    if (kpiCount === 1) return "single-kpi";
    if (kpiCount === 2) return "two-kpis";
    return "three-kpis";
  };

  console.log('🎨 Rendering DynamicGraphs:', {
    kpisCount: dashboardData.kpis.length,
    chartsCount: dashboardData.charts.length,
    charts: dashboardData.charts,
    dashboardData: dashboardData
  });

  // Debug: Check if charts exist
  if (dashboardData.charts && dashboardData.charts.length > 0) {
    console.log('✅ Charts found! First chart:', dashboardData.charts[0]);
  } else {
    console.warn('⚠️ NO CHARTS IN dashboardData!');
  }

  return (
    <div className="container1" style={{ padding: "20px 0" }}>
      {kpiChunks.map((chunk, index) => (
        <div 
          className={`row ${getRowClass()}`} 
          key={index}
          style={{ 
            display: "flex", 
            gap: "16px", 
            marginBottom: "20px",
            flexWrap: "wrap"
          }}
        >
          {chunk.map((kpi, idx) => (
            <div 
              className="kpi-card" 
              key={idx}
              style={{
                flex: 1,
                minWidth: "200px",
                padding: "20px",
                background: "#fff",
                borderRadius: "12px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                border: "1px solid #EBF2FA"
              }}
            >
              <h3 
                className="kpi-title"
                style={{
                  fontSize: "12px",
                  textTransform: "uppercase",
                  color: "#666",
                  marginBottom: "8px",
                  fontWeight: 600
                }}
              >
                {kpi.title}
              </h3>
              <h2 
                className="kpi-value"
                style={{
                  fontSize: "32px",
                  fontWeight: "bold",
                  color: "#2d2850",
                  margin: "8px 0"
                }}
              >
                {kpi.value}
              </h2>
              <p 
                className="kpi-desc"
                style={{
                  fontSize: "13px",
                  color: "#666",
                  marginTop: "8px"
                }}
              >
                {kpi.description}
              </p>
            </div>
          ))}
        </div>
      ))}
      {/* Charts Section - Always render if charts array exists (even if empty) */}
      {dashboardData.charts !== undefined ? (
        <div style={{ marginTop: "20px" }}>
          {dashboardData.charts.length > 0 ? (
            <>
              <h2 style={{ marginBottom: "20px", fontSize: "24px", color: "#2d2850" }}>Charts</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {dashboardData.charts.map((chart: any, index: number) => {
                  console.log(`🎨 Direct rendering chart ${index}:`, chart.title);
                  return renderChartCard(chart, index);
                })}
              </div>
            </>
          ) : (
            <div style={{ padding: "20px", textAlign: "center", color: "#999", background: "#f5f5f5", borderRadius: "8px" }}>
              <div style={{ fontSize: "18px", marginBottom: "8px" }}>📊</div>
              <div>No charts available in this response</div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
});

const getEChartOption = (chart: any): any => {
  // Normalize type: lower case, replace dashes with underscores, map aliases
  let type = (chart.type || "").toLowerCase().replace(/-/g, "_");
  if (type === "heat") type = "heatmap";
  if (type === "box") type = "boxplot";
  if (type === "box_plot") type = "boxplot";

  switch (type) {
    case "bar":
      return {
        color: BAR_COLORS.vertical,
        tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
        legend: { top: 0 },
        grid: { left: 70, right: 20, bottom: 40, top: 70, containLabel: true },
        xAxis: {
          type: "category",
          data: chart.data.x,
          name: chart.x_axis,
          nameLocation: "center",
          nameGap: 120, 
          axisLabel: {
            interval: 0, 
            rotate: 45, 
            formatter: function (value: string) {
              const maxLength = 20; 
              let lines = [];
              while (value.length > maxLength) {
                lines.push(value.substring(0, maxLength));
                value = value.substring(maxLength);
              }
              lines.push(value); 
              return lines.join("\n"); 
            },
            margin: 20,
          },
          axisLine: { show: true },
          axisTick: { show: true },
        },
        yAxis: {
          type: "value",
          name: chart.y_axis,
          nameLocation: "center",
          nameGap: 50,
          nameRotate: 90,
        },
        series: [
          {
            data: chart.data.y.map((value: any, i: number) => ({
              value,
              itemStyle: {
                color: BAR_COLORS.vertical[i % BAR_COLORS.vertical.length],
              },
            })),
            type: "bar",
            itemStyle: {
              borderRadius: [6, 6, 0, 0],
              shadowBlur: 8,
              shadowColor: "rgba(0,0,0,0.08)",
            },
            emphasis: { focus: "series" },
          },
        ],
        animationDuration: 900,
        animationEasing: "cubicOut",
      };

    case "pie":
    case "donut":
      const totalValue = chart.data.values.reduce((a: number, b: number) => a + b, 0);
      return {
        color: [
          "#2d2850", "#4664f0", "#730ab4", "#3c0aa0",
          "#ebdcdc", "#820064", "#dc0069", "#6e0028"
        ],
        tooltip: { 
          trigger: "item", 
          formatter: function(params: any) {
            const percent = params.percent.toFixed(1);
            return `${params.name}<br/>Value: ${params.value} (${percent}%)`;
          }
        },
        legend: { 
          top: 0, 
          left: "center",
          type: "scroll",
        },
        title: chart.type === "donut" ? {
          text: 'Total',
          subtext: totalValue.toLocaleString(),
          left: 'center',
          top: 'center',
          textStyle: {
            fontSize: 16,
            color: '#820263',
            fontWeight: 'normal'
          },
          subtextStyle: {
            fontSize: 32,
            color: '#820263',
            fontWeight: 'bold'
          }
        } : undefined,
        series: [
          {
            name: chart.title,
            type: "pie",
            radius: chart.type === "donut" ? ["45%", "70%"] : "60%",
            center: ["50%", "55%"],
            data: chart.data.labels.map((label: string, i: number) => ({
              value: chart.data.values[i],
              name: label,
            })),
            label: {
              show: true,
              formatter: function(params: any) {
                const name = params.name.length > 10 
                  ? params.name.substring(0, 10) + "..."
                  : params.name;
                return `${name}\n${params.percent.toFixed(1)}%`;
              },
            },
          }
        ]
      };

    case "line":
      return {
        color: ["#2d2850", "#4664f0", "#730ab4"],
        tooltip: { trigger: "axis" },
        legend: { top: 0 },
        grid: { left: 70, right: 20, bottom: 40, top: 70, containLabel: true },
        xAxis: {
          type: "category",
          data: chart.data.x,
          name: chart.x_axis,
          nameLocation: "center",
          nameGap: 35
        },
        yAxis: {
          type: "value",
          name: chart.y_axis,
          nameLocation: "center",
          nameGap: 50,
          nameRotate: 90
        },
        series: [
          {
            data: chart.data.y,
            type: "line",
            smooth: true,
            symbol: "circle",
            symbolSize: 10,
            lineStyle: { width: 4, color: "#2d2850" },
            itemStyle: { color: "#2d2850" },
            areaStyle: { 
              color: {
                type: "linear",
                x: 0, y: 0, x2: 0, y2: 1,
                colorStops: [
                  { offset: 0, color: "#4664f0" },
                  { offset: 1, color: "#ebdcdc" }
                ]
              },
              opacity: 0.2
            }
          }
        ]
      };

    case "gauge":
      const gaugeValue = parseFloat(String(chart.data.value).replace(/[^0-9.]/g, '')) || 0;
      const gaugeMin = chart.data.min || 0;
      const gaugeMax = chart.data.max || 100;
      
      const colorStops = chart.data.sections ? 
        chart.data.sections.map((section: any) => [
          (section.range[1] - gaugeMin) / (gaugeMax - gaugeMin),
          section.color
        ]) :
        [
          [0.3, '#ebdcdc'],
          [0.7, '#4664f0'],
          [1, '#2d2850']
        ];

      return {
        series: [{
          type: 'gauge',
          startAngle: 180,
          endAngle: 0,
          min: gaugeMin,
          max: gaugeMax,
          radius: '100%',
          axisLine: {
            lineStyle: {
              width: 30,
              color: colorStops
            }
          },
          detail: {
            valueAnimation: true,
            fontSize: 40,
            formatter: function(value: number) {
              return Number.isInteger(value) ? value.toString() : value.toFixed(2);
            },
          },
          data: [{
            value: gaugeValue,
            name: chart.title || '',
          }],
        }]
      };

    // Add more chart types as needed based on the full implementation
    default:
      return { series: [] };
  }
};

export default DynamicGraphs;

