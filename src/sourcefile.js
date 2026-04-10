bbicustom.dashboard.registerWidget({

  guid: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',

  pluginName: 'SankeyChart',

  // ─── INIT ────────────────────────────────────────────────────────────────────
  init: function () {
    this.container = document.createElement('div');
    this.container.setAttribute('id', this.element.getAttribute('id') + '_sankey');
    this.container.style.width  = '100%';
    this.container.style.height = '100%';
    this.container.className    = 'sankey-widget';
    this.element.appendChild(this.container);

    this.tooltip = document.createElement('div');
    this.tooltip.className = 'sankey-tooltip';
    document.body.appendChild(this.tooltip);

    this._renderDefault();
  },

  // ─── UPDATE ───────────────────────────────────────────────────────────────────
  update: function (option) {
    if (option.type === 'resize') {
      this._render(this._lastData);

    } else if (option.type === 'refresh') {
      var rawData = this.model.dataSource;
      var cols    = this.model.boundColumns;

      if (
        !cols.Source || cols.Source.length === 0 ||
        !cols.Target || cols.Target.length === 0 ||
        !cols.Value  || cols.Value.length  === 0
      ) {
        this._renderDefault();
        return;
      }

      var sourceCol = cols.Source[0].uniqueColumnName;
      var targetCol = cols.Target[0].uniqueColumnName;
      var valueCol  = cols.Value[0].uniqueColumnName;

      var nodeMap = {};
      var nodes   = [];
      var links   = [];

      rawData.forEach(function (row) {
        var src = String(row[sourceCol]);
        var tgt = String(row[targetCol]);
        var val = parseFloat(row[valueCol]) || 0;

        if (nodeMap[src] === undefined) { nodeMap[src] = nodes.length; nodes.push({ name: src }); }
        if (nodeMap[tgt] === undefined) { nodeMap[tgt] = nodes.length; nodes.push({ name: tgt }); }

        links.push({
          source: nodeMap[src],
          target: nodeMap[tgt],
          value:  val,
          _sourceLabel: src,
          _targetLabel: tgt
        });
      });

      this._lastData = { nodes: nodes, links: links };
      this._render(this._lastData);

    } else if (option.type === 'propertyChange') {
      this._render(this._lastData);
    }
  },

  // ─── DEFAULT PLACEHOLDER ─────────────────────────────────────────────────────
  _renderDefault: function () {
    var defaultData = {
      nodes: [
        { name: 'Channel A' }, { name: 'Channel B' },
        { name: 'Product X' }, { name: 'Product Y' }, { name: 'Product Z' },
        { name: 'Region 1' }, { name: 'Region 2' }
      ],
      links: [
        { source: 0, target: 2, value: 40, _sourceLabel: 'Channel A', _targetLabel: 'Product X' },
        { source: 0, target: 3, value: 20, _sourceLabel: 'Channel A', _targetLabel: 'Product Y' },
        { source: 1, target: 3, value: 30, _sourceLabel: 'Channel B', _targetLabel: 'Product Y' },
        { source: 1, target: 4, value: 35, _sourceLabel: 'Channel B', _targetLabel: 'Product Z' },
        { source: 2, target: 5, value: 25, _sourceLabel: 'Product X', _targetLabel: 'Region 1' },
        { source: 2, target: 6, value: 15, _sourceLabel: 'Product X', _targetLabel: 'Region 2' },
        { source: 3, target: 5, value: 30, _sourceLabel: 'Product Y', _targetLabel: 'Region 1' },
        { source: 3, target: 6, value: 20, _sourceLabel: 'Product Y', _targetLabel: 'Region 2' },
        { source: 4, target: 6, value: 35, _sourceLabel: 'Product Z', _targetLabel: 'Region 2' }
      ]
    };
    this._lastData = defaultData;
    this._render(defaultData);
  },

  // ─── CORE D3 RENDER ───────────────────────────────────────────────────────────
  _render: function (graphData) {
    if (!graphData) return;

    var self      = this;
    var props     = this.model.properties;
    var container = this.container;
    var width     = $(this.element).width()  || 400;
    var height    = $(this.element).height() || 300;

    var nodeWidth   = parseInt(props.nodeWidth   || '20');
    var nodePadding = parseInt(props.nodePadding || '10');
    var showLabels  = props.showLabels !== false && props.showLabels !== 'false';
    var linkOpacity = parseFloat(props.linkOpacity || '0.4');

    var alignMap = {
      'Left':    d3.sankeyLeft,
      'Right':   d3.sankeyRight,
      'Center':  d3.sankeyCenter,
      'Justify': d3.sankeyJustify
    };
    var alignFn = alignMap[props.nodeAlign] || d3.sankeyLeft;

    var palette = [
      (props.color1 || '#61dc3f').slice(0, 7),
      (props.color2 || '#2D99FF').slice(0, 7),
      (props.color3 || '#FF6C40').slice(0, 7),
      (props.color4 || '#826AF9').slice(0, 7),
      (props.color5 || '#2CD9C5').slice(0, 7)
    ];

    var colorScale = d3.scaleOrdinal(palette);

    d3.select(container).selectAll('*').remove();

    var svg = d3.select(container)
      .append('svg')
      .attr('width',  width)
      .attr('height', height);

    var margin = { top: 10, right: showLabels ? 120 : 10, bottom: 10, left: 10 };
    var innerW = width  - margin.left - margin.right;
    var innerH = height - margin.top  - margin.bottom;

    if (innerW < 10 || innerH < 10) return;

    var g = svg.append('g')
      .attr('transform', 'translate(' + margin.left + ',' + margin.top + ')');

    var graph = JSON.parse(JSON.stringify(graphData));

    var sankeyLayout = d3.sankey()
      .nodeWidth(nodeWidth)
      .nodePadding(nodePadding)
      .nodeAlign(alignFn)
      .extent([[0, 0], [innerW, innerH]]);

    try {
      sankeyLayout(graph);
    } catch (e) {
      svg.append('text')
        .attr('x', width / 2).attr('y', height / 2)
        .attr('text-anchor', 'middle')
        .attr('fill', '#cc0000')
        .text('Data contains cycles — Sankey cannot render.');
      return;
    }

    // Links
    g.append('g')
      .attr('class', 'links')
      .selectAll('path')
      .data(graph.links)
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('d', d3.sankeyLinkHorizontal())
      .attr('stroke', function (d) { return colorScale(d.source.name); })
      .attr('stroke-width', function (d) { return Math.max(1, d.width); })
      .style('stroke-opacity', linkOpacity)
      .on('mousemove', function (d) {
        self.tooltip.style.display = 'block';
        self.tooltip.style.left = (d3.event.pageX + 12) + 'px';
        self.tooltip.style.top  = (d3.event.pageY - 20) + 'px';
        self.tooltip.innerHTML  =
          '<strong>' + d._sourceLabel + ' → ' + d._targetLabel + '</strong><br/>' +
          'Value: ' + d.value;
      })
      .on('mouseout', function () { self.tooltip.style.display = 'none'; });

    // Nodes
    var node = g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(graph.nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .on('click', function (d) { self._onNodeClick(d); });

    node.append('rect')
      .attr('x',      function (d) { return d.x0; })
      .attr('y',      function (d) { return d.y0; })
      .attr('width',  function (d) { return d.x1 - d.x0; })
      .attr('height', function (d) { return Math.max(1, d.y1 - d.y0); })
      .attr('fill',   function (d) { return colorScale(d.name); })
      .attr('rx', 2).attr('ry', 2)
      .on('mousemove', function (d) {
        self.tooltip.style.display = 'block';
        self.tooltip.style.left = (d3.event.pageX + 12) + 'px';
        self.tooltip.style.top  = (d3.event.pageY - 20) + 'px';
        self.tooltip.innerHTML  = '<strong>' + d.name + '</strong><br/>Total: ' + d.value;
      })
      .on('mouseout', function () { self.tooltip.style.display = 'none'; });

    // Labels
    if (showLabels) {
      node.append('text')
        .attr('x', function (d) { return d.x0 < innerW / 2 ? d.x1 + 6 : d.x0 - 6; })
        .attr('y', function (d) { return (d.y0 + d.y1) / 2; })
        .attr('dy', '0.35em')
        .attr('text-anchor', function (d) { return d.x0 < innerW / 2 ? 'start' : 'end'; })
        .text(function (d) { return d.name; })
        .style('font-size', '11px')
        .style('fill', '#333');
    }
  },

  // ─── FILTER INTERACTION ───────────────────────────────────────────────────────
  _onNodeClick: function (nodeData) {
    if (this.model.initMode !== 'runtime') return;

    var cols = this.model.boundColumns;
    if (!cols.Source || cols.Source.length === 0) return;

    var selectedFilters = [];

    var sourceFilter = new bbicustom.dashboard.selectedColumnInfo();
    sourceFilter.condition        = 'include';
    sourceFilter.uniqueColumnName = cols.Source[0].uniqueColumnName;
    sourceFilter.values           = [nodeData.name];
    selectedFilters.push(sourceFilter);

    if (cols.Target && cols.Target.length > 0) {
      var targetFilter = new bbicustom.dashboard.selectedColumnInfo();
      targetFilter.condition        = 'include';
      targetFilter.uniqueColumnName = cols.Target[0].uniqueColumnName;
      targetFilter.values           = [nodeData.name];
      selectedFilters.push(targetFilter);
    }

    bbicustom.dashboard.filterData(this, selectedFilters);
  }

});
