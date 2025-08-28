import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ZoomIn, ZoomOut, RotateCcw, Play, Pause } from 'lucide-react';

const StaticGraphVisualization = ({ 
  nodes = [], 
  edges = [], 
  highlightedPath = [], 
  currentStep = null,
  onNodeClick = () => {},
  className = "w-full h-full"
}) => {
  const svgRef = useRef();
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!nodes.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 800;
    const height = 600;

    // Set up SVG
    svg
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .style("border", "1px solid #e2e8f0")
      .style("border-radius", "8px")
      .style("background", "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)");

    // Create container group for zoom/pan
    const container = svg.append("g")
      .attr("class", "graph-container");

    // Set up zoom behavior
    const zoomBehavior = d3.zoom()
      .scaleExtent([0.5, 3])
      .on("zoom", (event) => {
        container.attr("transform", event.transform);
        setZoom(event.transform.k);
      });

    svg.call(zoomBehavior);

    // Calculate fixed positions for nodes using a circular layout with some randomization
    const nodePositions = {};
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 3;
    
    nodes.forEach((node, index) => {
      // Primary circular layout
      const angle = (index / nodes.length) * 2 * Math.PI;
      let x = centerX + Math.cos(angle) * radius;
      let y = centerY + Math.sin(angle) * radius;
      
      // Add some structured variation to avoid overlap
      const layerOffset = (index % 3) * 40; // Multiple layers
      const angleOffset = (index % 7) * 0.2; // Small angle variations
      
      x += Math.cos(angle + angleOffset) * layerOffset;
      y += Math.sin(angle + angleOffset) * layerOffset;
      
      // Keep within bounds
      x = Math.max(50, Math.min(width - 50, x));
      y = Math.max(50, Math.min(height - 50, y));
      
      nodePositions[node.id] = { x, y };
    });

    // Create arrow markers for different states
    const defs = svg.append("defs");
    
    // Standard arrows
    ["bus", "metro", "active", "explored"].forEach(type => {
      const colors = {
        bus: "#3b82f6",
        metro: "#8b5cf6", 
        active: "#ef4444",
        explored: "#10b981"
      };
      
      defs.append("marker")
        .attr("id", `arrow-${type}`)
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 25)
        .attr("refY", 0)
        .attr("markerWidth", 8)
        .attr("markerHeight", 8)
        .attr("orient", "auto")
        .append("path")
        .attr("d", "M0,-5L10,0L0,5")
        .attr("fill", colors[type]);
    });

    // Helper functions
    const isEdgeActive = (edge) => {
      if (!currentStep) return false;
      return currentStep.current_node === edge.from || currentStep.current_node === edge.to;
    };

    const isEdgeExplored = (edge) => {
      if (!currentStep || !currentStep.visited) return false;
      return currentStep.visited.includes(edge.from) && currentStep.visited.includes(edge.to);
    };

    const isEdgeInPath = (edge) => {
      if (highlightedPath.length === 0) return false;
      for (let i = 0; i < highlightedPath.length - 1; i++) {
        if (highlightedPath[i] === edge.from && highlightedPath[i + 1] === edge.to) {
          return true;
        }
      }
      return false;
    };

    // Create links first (so they appear behind nodes)
    const linkData = edges.map(edge => ({
      ...edge,
      source: nodePositions[edge.from],
      target: nodePositions[edge.to]
    })).filter(edge => edge.source && edge.target);

    const links = container.append("g")
      .attr("class", "links")
      .selectAll("line")
      .data(linkData)
      .enter().append("line")
      .attr("x1", d => d.source.x)
      .attr("y1", d => d.source.y)
      .attr("x2", d => d.target.x)
      .attr("y2", d => d.target.y)
      .attr("stroke", d => {
        if (isEdgeInPath(d)) return "#ef4444";
        if (isEdgeActive(d)) return "#f59e0b";
        if (isEdgeExplored(d)) return "#10b981";
        return d.route_type === "metro" ? "#8b5cf6" : "#3b82f6";
      })
      .attr("stroke-width", d => {
        if (isEdgeInPath(d)) return 4;
        if (isEdgeActive(d)) return 3;
        return 2;
      })
      .attr("stroke-opacity", d => {
        if (currentStep) {
          if (isEdgeInPath(d) || isEdgeActive(d)) return 1;
          if (isEdgeExplored(d)) return 0.7;
          return 0.2;
        }
        return 0.6;
      })
      .attr("marker-end", d => {
        if (isEdgeInPath(d)) return "url(#arrow-active)";
        if (isEdgeActive(d)) return "url(#arrow-active)";
        if (isEdgeExplored(d)) return "url(#arrow-explored)";
        return `url(#arrow-${d.route_type})`;
      });

    // Animate path exploration
    if (currentStep) {
      // Add animated path indicator for current exploration
      const currentEdges = linkData.filter(d => isEdgeActive(d));
      currentEdges.forEach(edge => {
        const pathIndicator = container.append("circle")
          .attr("class", "path-indicator")
          .attr("r", 4)
          .attr("fill", "#ef4444")
          .attr("opacity", 0.8);

        // Animate along the edge
        pathIndicator
          .attr("cx", edge.source.x)
          .attr("cy", edge.source.y)
          .transition()
          .duration(1000)
          .ease(d3.easeLinear)
          .attr("cx", edge.target.x)
          .attr("cy", edge.target.y)
          .on("end", function() {
            d3.select(this).remove();
          });
      });
    }

    // Create nodes
    const nodeGroups = container.append("g")
      .attr("class", "nodes")
      .selectAll("g")
      .data(nodes)
      .enter().append("g")
      .attr("class", "node-group")
      .attr("transform", d => `translate(${nodePositions[d.id].x}, ${nodePositions[d.id].y})`)
      .style("cursor", "pointer")
      .on("click", (event, d) => onNodeClick(d));

    // Add glow filter for special nodes
    const glowFilter = defs.append("filter")
      .attr("id", "glow")
      .attr("x", "-50%")
      .attr("y", "-50%")
      .attr("width", "200%")
      .attr("height", "200%");

    glowFilter.append("feGaussianBlur")
      .attr("stdDeviation", "3")
      .attr("result", "coloredBlur");

    const feMerge = glowFilter.append("feMerge");
    feMerge.append("feMergeNode").attr("in", "coloredBlur");
    feMerge.append("feMergeNode").attr("in", "SourceGraphic");

    // Add node circles with enhanced visual effects
    nodeGroups.append("circle")
      .attr("r", d => {
        if (currentStep && currentStep.current_node === d.id) return 20;
        if (highlightedPath.includes(d.id)) return 18;
        return Math.max(12, Math.min(16, 12 + (d.connections_count || 0)));
      })
      .attr("fill", d => {
        if (currentStep && currentStep.current_node === d.id) {
          return "#ef4444"; // Current node - RED with pulse
        }
        if (currentStep && currentStep.visited && currentStep.visited.includes(d.id)) {
          return "#10b981"; // Visited node - GREEN
        }
        if (highlightedPath.includes(d.id)) {
          return "#f59e0b"; // Path node - YELLOW
        }
        if (currentStep) {
          return "#d1d5db"; // Inactive - GRAY
        }
        return "#6366f1"; // Default - BLUE
      })
      .attr("stroke", d => {
        if (currentStep && currentStep.current_node === d.id) return "#dc2626";
        return "#ffffff";
      })
      .attr("stroke-width", d => {
        if (currentStep && currentStep.current_node === d.id) return 3;
        return 2;
      })
      .attr("opacity", d => {
        if (currentStep) {
          if (currentStep.current_node === d.id) return 1;
          if (currentStep.visited && currentStep.visited.includes(d.id)) return 0.9;
          return 0.4;
        }
        return 0.9;
      })
      .attr("filter", d => {
        if (currentStep && currentStep.current_node === d.id) return "url(#glow)";
        return null;
      })
      .style("transition", "all 0.3s ease");

    // Add pulsing animation for current node
    if (currentStep && currentStep.current_node) {
      nodeGroups
        .filter(d => d.id === currentStep.current_node)
        .select("circle")
        .transition()
        .duration(800)
        .ease(d3.easeLinear)
        .attr("r", d => Math.max(12, Math.min(16, 12 + (d.connections_count || 0))) + 5)
        .transition()
        .duration(800)
        .ease(d3.easeLinear)
        .attr("r", d => Math.max(12, Math.min(16, 12 + (d.connections_count || 0))))
        .on("end", function repeat() {
          d3.select(this)
            .transition()
            .duration(800)
            .ease(d3.easeLinear)
            .attr("r", d => Math.max(12, Math.min(16, 12 + (d.connections_count || 0))) + 5)
            .transition()
            .duration(800)
            .ease(d3.easeLinear)
            .attr("r", d => Math.max(12, Math.min(16, 12 + (d.connections_count || 0))))
            .on("end", repeat);
        });
    }

    // Add node labels
    nodeGroups.append("text")
      .attr("dy", ".35em")
      .attr("text-anchor", "middle")
      .attr("font-size", "11px")
      .attr("font-weight", "bold")
      .attr("fill", "#ffffff")
      .attr("pointer-events", "none")
      .text(d => d.id)
      .style("text-shadow", "1px 1px 2px rgba(0,0,0,0.5)");

    // Add node info on hover
    nodeGroups.append("title")
      .text(d => `${d.name || d.id}\nConnections: ${d.connections_count || 0}\nClick to select`);

    // Cleanup function
    return () => {
      svg.selectAll(".path-indicator").remove();
    };
  }, [nodes, edges, highlightedPath, currentStep]);

  const handleZoomIn = () => {
    const svg = d3.select(svgRef.current);
    svg.transition().duration(300).call(
      d3.zoom().transform,
      d3.zoomTransform(svg.node()).scale(zoom * 1.5)
    );
  };

  const handleZoomOut = () => {
    const svg = d3.select(svgRef.current);
    svg.transition().duration(300).call(
      d3.zoom().transform,
      d3.zoomTransform(svg.node()).scale(zoom * 0.67)
    );
  };

  const handleReset = () => {
    const svg = d3.select(svgRef.current);
    svg.transition().duration(500).call(
      d3.zoom().transform,
      d3.zoomIdentity
    );
  };

  return (
    <div className={`relative ${className}`}>
      <div className="w-full h-full">
        <svg ref={svgRef} className="w-full h-full" />
        
        {/* Control Panel */}
        <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-2 space-y-2">
          <button
            onClick={handleZoomIn}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            onClick={handleReset}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
            title="Reset View"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* Enhanced Legend */}
        <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-xs">
          <h4 className="font-semibold text-sm mb-3">Algorithm Visualization</h4>
          <div className="space-y-2 text-xs">
            {!currentStep ? (
              <>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                  <span>Transit Stop (Node)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-0.5 bg-blue-600"></div>
                  <span>Bus Route</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-0.5 bg-purple-600"></div>
                  <span>Metro Route</span>
                </div>
                <div className="text-gray-600 mt-2">
                  Click nodes to select start → end, then run algorithm
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 rounded-full bg-red-500 animate-pulse"></div>
                  <span>Current Node (Processing)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span>Visited & Processed</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                  <span>Unvisited Node</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-0.5 bg-red-500"></div>
                  <span>Active Path</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  <span>Path Explorer</span>
                </div>
                <div className="text-gray-600 mt-2 font-medium">
                  🔍 Dijkstra's Algorithm Active
                </div>
              </>
            )}
          </div>
          <div className="mt-3 pt-2 border-t text-xs text-gray-600 flex justify-between">
            <span>Zoom: {(zoom * 100).toFixed(0)}%</span>
            <span>Nodes: {nodes.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaticGraphVisualization;