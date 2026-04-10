# Bold BI – Sankey Chart Custom Widget

A production-ready Sankey / flow diagram custom widget for [Bold BI](https://www.boldbi.com/) On-Premises deployments, built with [D3 v5](https://d3js.org/) and [d3-sankey](https://github.com/d3/d3-sankey).

Developed by [Canzuki](https://canzuki.com) — vendor-agnostic CX consulting across New Zealand and Australia.

---

## Requirements

- Bold BI **On-Premises** deployment
- Not supported on Syncfusion Managed Cloud Server

---

## Installation

1. Download [`dist/SankeyChart.bicw`](dist/SankeyChart.bicw)
2. In Bold BI, navigate to **Settings → Widgets → Add New Widget**
3. Browse to `SankeyChart.bicw` and click **Upload**
4. The widget appears under the **Relationship** category in the designer toolbar

---

## Data Binding

The widget expects a flat **edge-list** datasource — one row per flow, three columns:

| Field      | Type      | Description                         |
|------------|-----------|-------------------------------------|
| **Source** | Dimension | Name of the originating node        |
| **Target** | Dimension | Name of the destination node        |
| **Value**  | Measure   | Flow volume (controls ribbon width) |

### Example

| Source      | Target      | Value |
|-------------|-------------|-------|
| Web         | Checkout    | 340   |
| Checkout    | Payment     | 280   |
| Payment     | Confirmed   | 240   |
| Payment     | Abandoned   | 40    |
| Checkout    | Abandoned   | 60    |

> **Tip:** If the same node name appears at two different stages in a flow
> (e.g. a retry loop), rename the second occurrence to make it unique —
> e.g. `INT SEARCH` and `INT SEARCH (retry)`. Sankey diagrams cannot render
> cycles where a node feeds back into itself or an earlier stage.

---

## Widget Properties

| Property       | Options                         | Default |
|----------------|---------------------------------|---------|
| Node Width     | 10 / 20 / 30                    | 20      |
| Node Padding   | 5 / 10 / 20                     | 10      |
| Show Labels    | true / false                    | true    |
| Align Nodes    | Left / Right / Center / Justify | Left    |
| Link Opacity   | 0.2 / 0.4 / 0.6 / 0.8          | 0.4     |
| Node Color 1–5 | Colour pickers                  | —       |

---

## Filter Interaction

Clicking a node filters all other widgets on the dashboard by that node's
value. The filter is applied to both the **Source** and **Target** columns so
nodes that appear on either side of a flow are correctly captured.

---

## Building from Source

```bash
bash build.sh
```

Requires `zip`. Dependencies (D3 v5, d3-sankey) are bundled in `src/` so no
internet connection is needed at build time.

Output: `dist/SankeyChart.bicw`

### Manual build (no bash)

```bash
cd src
zip -r ../dist/SankeyChart.bicw widgetconfig.json sourcefile.js d3.min.js d3-sankey.min.js style/ icon/
```

---

## Project Structure

```
boldbi-sankey-widget/
├── README.md
├── LICENSE
├── .gitignore
├── build.sh                  ← rebuilds .bicw from source
├── dist/
│   └── SankeyChart.bicw      ← ready-to-upload Bold BI widget
└── src/
    ├── widgetconfig.json
    ├── sourcefile.js
    ├── d3.min.js             ← D3 v5.16.0 (ISC licence)
    ├── d3-sankey.min.js      ← d3-sankey v0.12.3 (BSD-3 licence)
    ├── style/
    │   └── sankey.css
    └── icon/
        └── icon.png
```

---

## Dependencies

| Library   | Version | Licence |
|-----------|---------|---------|
| D3        | 5.16.0  | ISC     |
| d3-sankey | 0.12.3  | BSD-3   |

---

## Contributing

Pull requests are welcome. For significant changes please open an issue first
to discuss what you would like to change.

---

## Licence

MIT License

Copyright (c) 2026 Paul Wilson / Canzuki

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

*Built by [Canzuki](https://canzuki.com) · Problem first. Platform last.*


