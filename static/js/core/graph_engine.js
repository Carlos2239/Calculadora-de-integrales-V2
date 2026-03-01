export class GraphEngine {
    constructor(containerId) {
        this.containerId = containerId;
    }

    renderGraph(graphData, isDefinite, showDual) {
        if (!graphData || !graphData.x) return;

        const plotData = [];
        let hasAreaAnim = false;
        let frames = [];
        let sliderSteps = [];
        let areaTraceIndex = 1; // f(x) is 0, F(x) or area could be 1

        if (showDual && graphData.y_int && graphData.y_int.length > 0) {
            plotData.push({
                x: graphData.x,
                y: graphData.y_int,
                mode: 'lines',
                name: 'F(x)',
                line: { color: '#F43F5E', width: 2.5, dash: 'solid' },
                hovertemplate: 'x: %{x:.2f}<br>F(x): %{y:.2f}<extra></extra>'
            });
        } else {
            plotData.push({
                x: graphData.x,
                y: graphData.y,
                mode: 'lines',
                name: 'f(x)',
                line: { color: '#22D3EE', width: 2.5 },
                hovertemplate: 'x: %{x:.2f}<br>f(x): %{y:.2f}<extra></extra>'
            });

            if (isDefinite && graphData.area_x && graphData.area_y) {
                hasAreaAnim = true;
                areaTraceIndex = plotData.length;

                // Empezamos vacío para animarlo
                plotData.push({
                    x: [graphData.area_x[0]],
                    y: [graphData.area_y[0]],
                    fill: 'tozeroy',
                    type: 'scatter',
                    mode: 'none',
                    fillcolor: 'rgba(79, 70, 229, 0.4)',
                    name: 'Área',
                    hoverinfo: 'none'
                });

                const N = graphData.area_x.length;
                const skip = Math.max(1, Math.floor(N / 40));

                for (let i = 0; i < N; i += skip) {
                    const sliceX = graphData.area_x.slice(0, i + 1);
                    const sliceY = graphData.area_y.slice(0, i + 1);
                    const frameName = `frame_${i}`;

                    frames.push({
                        name: frameName,
                        data: [{ x: sliceX, y: sliceY }],
                        traces: [areaTraceIndex]
                    });

                    sliderSteps.push({
                        label: `${graphData.area_x[i].toFixed(1)}`,
                        method: 'animate',
                        args: [[frameName], {
                            mode: 'immediate',
                            transition: { duration: 0 },
                            frame: { duration: 30, redraw: false }
                        }]
                    });
                }

                // Ultimo frame exacto
                frames.push({
                    name: 'frame_final',
                    data: [{ x: graphData.area_x, y: graphData.area_y }],
                    traces: [areaTraceIndex]
                });
                sliderSteps.push({
                    label: `${graphData.area_x[N - 1].toFixed(1)}`,
                    method: 'animate',
                    args: [['frame_final'], { mode: 'immediate', transition: { duration: 0 }, frame: { duration: 30, redraw: false } }]
                });
            }
        }

        const layout = {
            paper_bgcolor: 'transparent',
            plot_bgcolor: 'transparent',
            margin: { t: 30, r: 30, b: hasAreaAnim ? 100 : 50, l: 50 },
            xaxis: {
                title: 'x',
                gridcolor: 'rgba(51, 65, 85, 0.5)',
                zerolinecolor: 'rgba(148, 163, 184, 0.8)',
                zerolinewidth: 2
            },
            yaxis: {
                title: showDual ? 'F(x)' : 'f(x)',
                gridcolor: 'rgba(51, 65, 85, 0.5)',
                zerolinecolor: 'rgba(148, 163, 184, 0.8)',
                zerolinewidth: 2
            },
            font: { color: 'var(--text-main, #F8FAFC)' },
            showlegend: true,
            legend: { x: 0, y: 1, bgcolor: 'rgba(0,0,0,0)' },
            hovermode: 'x unified',
            hoverlabel: {
                bgcolor: '#1E293B',
                bordercolor: '#334155',
                font: { color: '#F8FAFC' }
            }
        };

        if (hasAreaAnim) {
            layout.updatemenus = [{
                type: 'buttons',
                showactive: false,
                x: 0,
                y: -0.2,
                xanchor: 'left',
                yanchor: 'top',
                direction: 'right',
                buttons: [{
                    label: '▶',
                    method: 'animate',
                    args: [null, {
                        fromcurrent: true,
                        transition: { duration: 0 },
                        frame: { duration: 30, redraw: false }
                    }]
                }, {
                    label: '⏸',
                    method: 'animate',
                    args: [[null], {
                        mode: 'immediate',
                        transition: { duration: 0 },
                        frame: { duration: 0, redraw: false }
                    }]
                }]
            }];

            layout.sliders = [{
                active: 0,
                steps: sliderSteps,
                x: 0.15,
                len: 0.85,
                xanchor: 'left',
                y: -0.2,
                yanchor: 'top',
                currentvalue: {
                    visible: true,
                    prefix: 'Límite x: ',
                    xanchor: 'right',
                    font: { size: 12, color: '#94a3b8' }
                },
                pad: { t: 0 },
                font: { color: '#64748b' }
            }];
        }

        const config = {
            responsive: true,
            displayModeBar: true,
            displaylogo: false,
            modeBarButtonsToRemove: ['lasso2d', 'select2d']
        };

        Plotly.react(this.containerId, plotData, layout, config).then(() => {
            if (hasAreaAnim) {
                Plotly.addFrames(this.containerId, frames);
                if (document.documentElement.getAttribute('data-reduce-animations') !== 'true') {
                    // Auto-play the animation
                    setTimeout(() => {
                        Plotly.animate(this.containerId, null, {
                            transition: { duration: 0 },
                            frame: { duration: 30, redraw: false }
                        });
                    }, 600);
                }
            }
        });
    }
}
