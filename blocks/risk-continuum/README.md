# risk-continuum

Custom **risk-continuum** block. Purpose: interactive Risk Continuum chart on the Reducing Harm page. The chart's four "+" buttons open a dialog per product (icon, heading and description).

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content:

- First row (graph, required): two image-only cells, `desktop graph SVG | mobile graph SVG`. The SVGs must keep their button group IDs (`btn_1`-`btn_4` on desktop, `mobile_btn_1`-`mobile_btn_4` on mobile) or the "+" buttons will not open dialogs.
- One row per product, in this order: `icon | heading + paragraph` (Nicotine Pouches, e-cigarettes, Tobacco Heating Products, Smokeless Tobacco Products). Row order is significant: rows are matched to the graph's "+" buttons in order (desktop `btn_1` = pouches, `btn_2` = heating, `btn_3` = e-cigarettes, `btn_4` = smokeless; mobile buttons are mapped accordingly).

The icon cell must hold only the image (any text stops it being treated as the icon). The section holding this block is styled `light-grey`.

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
