// import React, { useEffect, useRef, useState } from 'react';
// import * as d3 from 'd3';
// import { motion } from 'framer-motion';
// import { ZoomIn, ZoomOut, RotateCcw, Play, Pause } from 'lucide-react';

// const GraphVisualization = ({ 
//   nodes = [], 
//   edges = [], 
//   highlightedPath = [], 
//   currentStep = null,
//   onNodeClick = () => {},
//   className = "w-full h-full"
// }) => {
//   const svgRef = useRef();
//   const [zoom, setZoom] = useState(1);
//   const [isSimulationRunning, setIsSimulationRunning] = useState(true);
//   const simulationRef = useRef();

//   useEffect(() => {
//     if (!nodes.length) return;

//     const svg = d3.select(svgRef.current);
//     svg.selectAll("*").remove();

//     const width = 800;
//     const height = 600;
//     const margin = 50;

//     // Set up SVG
//     svg
//       .attr("width", width)
//       .attr("height", height)
//       .attr("viewBox", `0 0 ${width} ${height}`)
//       .style("border", "1px solid #e2e8f0")
//       .style("border-radius", "8px")
//       .style("background", "#ffffff");

//     // Create container group for zoom/pan
//     const container = svg.append("g")
//       .attr("class", "graph-container");

//     // Set up zoom behavior
//     const zoomBehavior = d3.zoom()
//       .scaleExtent([0.1, 4])
//       .on("zoom", (event) => {
//         container.attr("transform", event.transform);
//         setZoom(event.transform.k);
//       });

//     svg.call(zoomBehavior);

//     // Prepare data with better initial positioning
//     const nodeData = nodes.map((node, index) => {
//       const angle = (index / nodes.length) * 2 * Math.PI;
//       const radius = Math.min(width, height) / 3;
//       return {
//         id: node.id,
//         name: node.name,
//         connections_count: node.connections_count,
//         x: width / 2 + Math.cos(angle) * radius + (Math.random() - 0.5) * 50,
//         y: height / 2 + Math.sin(angle) * radius + (Math.random() - 0.5) * 50
//       };
//     }));

//     const linkData = edges.map(edge => ({
//       source: edge.from,
//       target: edge.to,
//       route_id: edge.route_id,
//       route_type: edge.route_type,
//       time: edge.time,
//       cost: edge.cost
//     }));

//     // Create force simulation with gentler forces
//     const simulation = d3.forceSimulation(nodeData)
//       .force("link", d3.forceLink(linkData)
//         .id(d => d.id)
//         .distance(100)
//         .strength(0.05))
//       .force("charge", d3.forceManyBody()
//         .strength(-200)
//         .distanceMax(150))
//       .force("center", d3.forceCenter(width / 2, height / 2))
//       .force("collision", d3.forceCollide().radius(30))
//       .alpha(0.3)  // Start with lower energy
//       .alphaDecay(0.05);  // Slower decay

//     simulationRef.current = simulation;

//     // Create arrow markers for directed edges
//     svg.append("defs").selectAll("marker")
//       .data(["bus", "metro"])
//       .enter().append("marker")
//       .attr("id", d => `arrow-${d}`)
//       .attr("viewBox", "0 -5 10 10")
//       .attr("refX", 20)
//       .attr("refY", 0)
//       .attr("markerWidth", 6)
//       .attr("markerHeight", 6)
//       .attr("orient", "auto")
//       .append("path")
//       .attr("d", "M0,-5L10,0L0,5")
//       .attr("fill", d => d === "metro" ? "#f63be0" : "#64f63b");

//     // Create links
//     const links = container.append("g")
//       .attr("class", "links")
//       .selectAll("line")
//       .data(linkData)
//       .enter().append("line")
//       .attr("stroke", d => {
//         if (highlightedPath.length > 0) {
//           const isHighlighted = highlightedPath.some(pathEdge => 
//             pathEdge.from === d.source.id && pathEdge.to === d.target.id
//           );
//           return isHighlighted ? "#ef4444" : "#d1d5db";
//         }
//         return d.route_type === "metro" ? "#d97706" : "#64f63b";
//       })
//       .attr("stroke-width", d => {
//         if (highlightedPath.length > 0) {
//           const isHighlighted = highlightedPath.some(pathEdge => 
//             pathEdge.from === d.source.id && pathEdge.to === d.target.id
//           );
//           return isHighlighted ? 4 : 1;
//         }
//         return 2;
//       })
//       .attr("stroke-opacity", d => {
//         if (highlightedPath.length > 0) {
//           const isHighlighted = highlightedPath.some(pathEdge => 
//             pathEdge.from === d.source.id && pathEdge.to === d.target.id
//           );
//           return isHighlighted ? 1 : 0.3;
//         }
//         return 0.6;
//       })
//       .attr("marker-end", d => `url(#arrow-${d.route_type})`);

//     // Add link labels for highlighted paths
//     if (highlightedPath.length > 0) {
//       const linkLabels = container.append("g")
//         .attr("class", "link-labels")
//         .selectAll("text")
//         .data(linkData.filter(d => 
//           highlightedPath.some(pathEdge => 
//             pathEdge.from === d.source.id && pathEdge.to === d.target.id
//           )
//         ))
//         .enter().append("text")
//         .attr("class", "link-label")
//         .attr("font-size", "10px")
//         .attr("font-weight", "bold")
//         .attr("fill", "#ef4444")
//         .attr("text-anchor", "middle")
//         .text(d => `${d.time}min`);
//     }

//     // Create nodes
//     const nodeGroups = container.append("g")
//       .attr("class", "nodes")
//       .selectAll("g")
//       .data(nodeData)
//       .enter().append("g")
//       .attr("class", "node-group")
//       .style("cursor", "pointer")
//       .call(d3.drag()
//         .on("start", dragstarted)
//         .on("drag", dragged)
//         .on("end", dragended))
//       .on("click", (event, d) => onNodeClick(d));

//     // Add node circles with better highlighting
//     const nodeCircles = nodeGroups.append("circle")
//       .attr("r", d => {
//         // Make current node larger
//         if (currentStep && currentStep.current_node === d.id) {
//           return 18;
//         }
//         // Make selected start/end nodes larger
//         if (d.id === highlightedPath[0] || d.id === highlightedPath[highlightedPath.length - 1]) {
//           return 16;
//         }
//         return Math.max(10, Math.min(16, 10 + d.connections_count));
//       })
//       .attr("fill", d => {
//         if (currentStep && currentStep.current_node === d.id) {
//           return "#ef4444"; // Current node in algorithm - RED
//         }
//         if (currentStep && currentStep.visited && currentStep.visited.includes(d.id)) {
//           return "#10b981"; // Visited node - GREEN
//         }
//         if (highlightedPath.length > 0 && highlightedPath.includes(d.id)) {
//           return "#f59e0b"; // Path node - YELLOW
//         }
//         // Dim non-active nodes when algorithm is running
//         if (currentStep) {
//           return "#d1d5db"; // Gray for non-active nodes
//         }
//         return "#6366f1"; // Default - BLUE
//       })
//       .attr("stroke", d => {
//         if (currentStep && currentStep.current_node === d.id) {
//           return "#dc2626"; // Darker red border for current node
//         }
//         return "#ffffff";
//       })
//       .attr("stroke-width", d => {
//         if (currentStep && currentStep.current_node === d.id) {
//           return 4; // Thicker border for current node
//         }
//         return 2;
//       })
//       .attr("opacity", d => {
//         if (currentStep) {
//           if (currentStep.current_node === d.id) return 1;
//           if (currentStep.visited && currentStep.visited.includes(d.id)) return 0.8;
//           return 0.3; // Dim non-active nodes during algorithm
//         }
//         return 0.9;
//       });

//     // Add node labels
//     const nodeLabels = nodeGroups.append("text")
//       .attr("dx", 0)
//       .attr("dy", ".35em")
//       .attr("text-anchor", "middle")
//       .attr("font-size", "10px")
//       .attr("font-weight", "bold")
//       .attr("fill", "#ffffff")
//       .attr("pointer-events", "none")
//       .text(d => d.id);

//     // Add node info on hover
//     nodeGroups.append("title")
//       .text(d => `${d.name}\nConnections: ${d.connections_count}\nClick to explore`);

//     // Update positions on simulation tick
//     simulation.on("tick", () => {
//       links
//         .attr("x1", d => d.source.x)
//         .attr("y1", d => d.source.y)
//         .attr("x2", d => d.target.x)
//         .attr("y2", d => d.target.y);

//       nodeGroups
//         .attr("transform", d => `translate(${d.x},${d.y})`);

//       // Update link labels if they exist
//       if (highlightedPath.length > 0) {
//         container.selectAll(".link-label")
//           .attr("x", d => (d.source.x + d.target.x) / 2)
//           .attr("y", d => (d.source.y + d.target.y) / 2);
//       }
//     });

//     // Drag functions
//     function dragstarted(event, d) {
//       if (!event.active) simulation.alphaTarget(0.3).restart();
//       d.fx = d.x;
//       d.fy = d.y;
//     }

//     function dragged(event, d) {
//       d.fx = event.x;
//       d.fy = event.y;
//     }

//     function dragended(event, d) {
//       if (!event.active) simulation.alphaTarget(0);
//       d.fx = null;
//       d.fy = null;
//     }

//     // Cleanup
//     return () => {
//       if (simulation) {
//         simulation.stop();
//       }
//     };
//   }, [nodes, edges, highlightedPath, currentStep]);

//   const handleZoomIn = () => {
//     const svg = d3.select(svgRef.current);
//     svg.transition().duration(300).call(
//       d3.zoom().transform,
//       d3.zoomTransform(svg.node()).scale(zoom * 1.5)
//     );
//   };

//   const handleZoomOut = () => {
//     const svg = d3.select(svgRef.current);
//     svg.transition().duration(300).call(
//       d3.zoom().transform,
//       d3.zoomTransform(svg.node()).scale(zoom * 0.67)
//     );
//   };

//   const handleReset = () => {
//     const svg = d3.select(svgRef.current);
//     svg.transition().duration(500).call(
//       d3.zoom().transform,
//       d3.zoomIdentity
//     );
//     if (simulationRef.current) {
//       simulationRef.current.alpha(1).restart();
//     }
//   };

//   const toggleSimulation = () => {
//     if (simulationRef.current) {
//       if (isSimulationRunning) {
//         simulationRef.current.stop();
//       } else {
//         simulationRef.current.alpha(0.3).restart();
//       }
//       setIsSimulationRunning(!isSimulationRunning);
//     }
//   };

//   return (
//     <div className={`relative ${className}`}>
//       <motion.div
//         initial={{ opacity: 0, scale: 0.95 }}
//         animate={{ opacity: 1, scale: 1 }}
//         transition={{ duration: 0.5 }}
//         className="w-full h-full"
//       >
//         <svg ref={svgRef} className="w-full h-full" />
        
//         {/* Control Panel */}
//         <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-2 space-y-2">
//           <button
//             onClick={handleZoomIn}
//             className="p-2 hover:bg-gray-100 rounded-md transition-colors"
//             title="Zoom In"
//           >
//             <ZoomIn className="h-4 w-4" />
//           </button>
//           <button
//             onClick={handleZoomOut}
//             className="p-2 hover:bg-gray-100 rounded-md transition-colors"
//             title="Zoom Out"
//           >
//             <ZoomOut className="h-4 w-4" />
//           </button>
//           <button
//             onClick={handleReset}
//             className="p-2 hover:bg-gray-100 rounded-md transition-colors"
//             title="Reset View"
//           >
//             <RotateCcw className="h-4 w-4" />
//           </button>
//           <button
//             onClick={toggleSimulation}
//             className="p-2 hover:bg-gray-100 rounded-md transition-colors"
//             title={isSimulationRunning ? "Pause Simulation" : "Resume Simulation"}
//           >
//             {isSimulationRunning ? 
//               <Pause className="h-4 w-4" /> : 
//               <Play className="h-4 w-4" />
//             }
//           </button>
//         </div>

//         {/* Legend */}
//         <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-xs">
//           <h4 className="font-semibold text-sm mb-3">Algorithm Visualization</h4>
//           <div className="space-y-2 text-xs">
//             {!currentStep ? (
//               <>
//                 <div className="flex items-center space-x-2">
//                   <div className="w-3 h-3 rounded-full bg-blue-600"></div>
//                   <span>Transit Stop (Node)</span>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                   <div className="w-3 h-0.5 bg-green-400"></div>
//                   <span>Bus Connection</span>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                   <div className="w-3 h-0.5 bg-amber-600"></div>
//                   <span>Metro Connection</span>
//                 </div>
//                 <div className="text-gray-600 mt-2">
//                   Click nodes to select start → end points, then run algorithm visualization
//                 </div>
//               </>
//             ) : (
//               <>
//                 <div className="flex items-center space-x-2">
//                   <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-red-700"></div>
//                   <span>Current Node (Processing)</span>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                   <div className="w-3 h-3 rounded-full bg-green-500"></div>
//                   <span>Visited & Processed</span>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                   <div className="w-3 h-3 rounded-full bg-gray-400"></div>
//                   <span>Unvisited Node</span>
//                 </div>
//                 {highlightedPath.length > 0 && (
//                   <div className="flex items-center space-x-2">
//                     <div className="w-3 h-3 rounded-full bg-amber-500"></div>
//                     <span>Current Path</span>
//                   </div>
//                 )}
//                 <div className="text-gray-600 mt-2 font-medium">
//                   🔍 Dijkstra's Algorithm Running
//                 </div>
//               </>
//             )}
//           </div>
//           <div className="mt-3 pt-2 border-t text-xs text-gray-600 flex justify-between">
//             <span>Zoom: {(zoom * 100).toFixed(0)}%</span>
//             <span>Nodes: {nodes.length}</span>
//           </div>
//         </div>
//       </motion.div>
//     </div>
//   );
// };

// export default GraphVisualization;

import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { ZoomIn, ZoomOut, RotateCcw, Play, Pause } from 'lucide-react';

const GraphVisualization = ({ 
  nodes = [], 
  edges = [], 
  highlightedPath = [], 
  currentStep = null,
  onNodeClick = () => {},
  className = "w-full h-full"
}) => {
  const svgRef = useRef();
  const [zoom, setZoom] = useState(1);
  const [isSimulationRunning, setIsSimulationRunning] = useState(true);
  const simulationRef = useRef();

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
      .style("background", "#ffffff");

    // Create container group for zoom/pan
    const container = svg.append("g")
      .attr("class", "graph-container");

    // Set up zoom behavior
    const zoomBehavior = d3.zoom()
      .scaleExtent([0.1, 4])
      .on("zoom", (event) => {
        container.attr("transform", event.transform);
        setZoom(event.transform.k);
      });

    svg.call(zoomBehavior);

    // Prepare data with better initial positioning
    const nodeData = nodes.map((node, index) => {
      const angle = (index / nodes.length) * 2 * Math.PI;
      const radius = Math.min(width, height) / 3;
      return {
        id: node.id,
        name: node.name,
        connections_count: node.connections_count || 0,
        x: width / 2 + Math.cos(angle) * radius + (Math.random() - 0.5) * 50,
        y: height / 2 + Math.sin(angle) * radius + (Math.random() - 0.5) * 50
      };
    });

    const linkData = edges.map(edge => ({
      source: edge.from,
      target: edge.to,
      route_id: edge.route_id,
      route_type: edge.route_type || 'bus',
      time: edge.time || 0,
      cost: edge.cost || 0
    }));

    // Create force simulation with better spacing
    const simulation = d3.forceSimulation(nodeData)
      .force("link", d3.forceLink(linkData)
        .id(d => d.id)
        .distance(120)  // Increased distance for less clutter
        .strength(0.1))  // Increased strength for better positioning
      .force("charge", d3.forceManyBody()
        .strength(-300)  // Stronger repulsion for better spacing
        .distanceMax(200))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(35))  // Larger collision radius
      .alpha(0.5)  // Higher initial energy
      .alphaDecay(0.02);  // Much slower decay for better convergence

    simulationRef.current = simulation;

    // Create arrow markers for directed edges
    const defs = svg.append("defs");
    
    ["bus", "metro"].forEach(type => {
      defs.append("marker")
        .attr("id", `arrow-${type}`)
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 20)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("d", "M0,-5L10,0L0,5")
        .attr("fill", type === "metro" ? "#d97706" : "#64f63b");
    });

    // Helper function to check if edge is highlighted
    const isEdgeHighlighted = (edge) => {
      if (highlightedPath.length === 0) return false;
      return highlightedPath.some(pathEdge => 
        (pathEdge.from === edge.source.id && pathEdge.to === edge.target.id) ||
        (typeof pathEdge === 'string' && (pathEdge === edge.source.id || pathEdge === edge.target.id))
      );
    };

    // Create links
    const links = container.append("g")
      .attr("class", "links")
      .selectAll("line")
      .data(linkData)
      .enter().append("line")
      .attr("stroke", d => {
        if (highlightedPath.length > 0) {
          return isEdgeHighlighted(d) ? "#ef4444" : "#d1d5db";
        }
        return d.route_type === "metro" ? "#d97706" : "#64f63b";
      })
      .attr("stroke-width", d => {
        if (highlightedPath.length > 0) {
          return isEdgeHighlighted(d) ? 5 : 1.5;  // Thicker highlighted edges
        }
        return 2.5;  // Thicker default edges for better visibility
      })
      .attr("stroke-opacity", d => {
        if (highlightedPath.length > 0) {
          return isEdgeHighlighted(d) ? 1 : 0.4;  // Better contrast
        }
        return 0.8;  // Higher default opacity
      })
      .attr("marker-end", d => `url(#arrow-${d.route_type})`);

    // Add link labels for highlighted paths
    if (highlightedPath.length > 0) {
      const highlightedLinks = linkData.filter(d => isEdgeHighlighted(d));
      
      if (highlightedLinks.length > 0) {
        container.append("g")
          .attr("class", "link-labels")
          .selectAll("text")
          .data(highlightedLinks)
          .enter().append("text")
          .attr("class", "link-label")
          .attr("font-size", "10px")
          .attr("font-weight", "bold")
          .attr("fill", "#ef4444")
          .attr("text-anchor", "middle")
          .text(d => `${d.time}min`);
      }
    }

    // Helper function to check if node is highlighted
    const isNodeHighlighted = (nodeId) => {
      if (highlightedPath.length === 0) return false;
      return highlightedPath.includes(nodeId) || 
             highlightedPath.some(item => item.from === nodeId || item.to === nodeId);
    };

    // Create nodes
    const nodeGroups = container.append("g")
      .attr("class", "nodes")
      .selectAll("g")
      .data(nodeData)
      .enter().append("g")
      .attr("class", "node-group")
      .style("cursor", "pointer")
      .call(d3.drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended))
      .on("click", (event, d) => onNodeClick(d));

    // Add node circles with better highlighting
    nodeGroups.append("circle")
      .attr("r", d => {
        // Make current node larger
        if (currentStep && currentStep.current_node === d.id) {
          return 18;
        }
        // Make highlighted nodes larger
        if (isNodeHighlighted(d.id)) {
          return 16;
        }
        return Math.max(10, Math.min(16, 10 + d.connections_count));
      })
      .attr("fill", d => {
        if (currentStep && currentStep.current_node === d.id) {
          return "#ef4444"; // Current node in algorithm - RED
        }
        if (currentStep && currentStep.visited && currentStep.visited.includes(d.id)) {
          return "#10b981"; // Visited node - GREEN
        }
        if (isNodeHighlighted(d.id)) {
          return "#f59e0b"; // Path node - YELLOW
        }
        // Dim non-active nodes when algorithm is running
        if (currentStep) {
          return "#d1d5db"; // Gray for non-active nodes
        }
        return "#6366f1"; // Default - BLUE
      })
      .attr("stroke", d => {
        if (currentStep && currentStep.current_node === d.id) {
          return "#dc2626"; // Darker red border for current node
        }
        return "#ffffff";
      })
      .attr("stroke-width", d => {
        if (currentStep && currentStep.current_node === d.id) {
          return 4; // Thicker border for current node
        }
        return 2;
      })
      .attr("opacity", d => {
        if (currentStep) {
          if (currentStep.current_node === d.id) return 1;
          if (currentStep.visited && currentStep.visited.includes(d.id)) return 0.8;
          return 0.3; // Dim non-active nodes during algorithm
        }
        return 0.9;
      });

    // Add node labels
    nodeGroups.append("text")
      .attr("dx", 0)
      .attr("dy", ".35em")
      .attr("text-anchor", "middle")
      .attr("font-size", "10px")
      .attr("font-weight", "bold")
      .attr("fill", "#ffffff")
      .attr("pointer-events", "none")
      .text(d => d.id);

    // Add node info on hover
    nodeGroups.append("title")
      .text(d => `${d.name || d.id}\nConnections: ${d.connections_count}\nClick to explore`);

    // Update positions on simulation tick
    simulation.on("tick", () => {
      links
        .attr("x1", d => d.source.x)
        .attr("y1", d => d.source.y)
        .attr("x2", d => d.target.x)
        .attr("y2", d => d.target.y);

      nodeGroups
        .attr("transform", d => `translate(${d.x},${d.y})`);

      // Update link labels if they exist
      container.selectAll(".link-label")
        .attr("x", d => (d.source.x + d.target.x) / 2)
        .attr("y", d => (d.source.y + d.target.y) / 2);
    });

    // Drag functions
    function dragstarted(event, d) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event, d) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event, d) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    // Cleanup
    return () => {
      if (simulation) {
        simulation.stop();
      }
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
    if (simulationRef.current) {
      simulationRef.current.alpha(1).restart();
    }
  };

  const toggleSimulation = () => {
    if (simulationRef.current) {
      if (isSimulationRunning) {
        simulationRef.current.stop();
      } else {
        simulationRef.current.alpha(0.3).restart();
      }
      setIsSimulationRunning(!isSimulationRunning);
    }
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
          <button
            onClick={toggleSimulation}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
            title={isSimulationRunning ? "Pause Simulation" : "Resume Simulation"}
          >
            {isSimulationRunning ? 
              <Pause className="h-4 w-4" /> : 
              <Play className="h-4 w-4" />
            }
          </button>
        </div>

        {/* Legend */}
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
                  <div className="w-3 h-0.5 bg-green-400"></div>
                  <span>Bus Connection</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-0.5 bg-amber-600"></div>
                  <span>Metro Connection</span>
                </div>
                <div className="text-gray-600 mt-2">
                  Click nodes to select start → end points, then run algorithm visualization
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-red-700"></div>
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
                {highlightedPath.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                    <span>Current Path</span>
                  </div>
                )}
                <div className="text-gray-600 mt-2 font-medium">
                  🔍 Dijkstra's Algorithm Running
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

export default GraphVisualization;