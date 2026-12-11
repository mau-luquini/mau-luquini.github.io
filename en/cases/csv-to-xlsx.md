---
title: 300 MB CSV to Excel in 71 seconds, serverless
categoria: Web tool · Performance
resumo: A converter that runs entirely in the browser. The financial file never leaves the user's machine, and memory stays flat even at almost 2 million rows.
papel: Concept and code
periodo: 2026
ganho: "1 h notebook → seconds"
stack: JavaScript · Web Workers · Streams API · OOXML
demo: /demos/csv-para-xlsx/
outro_idioma: /cases/csv-para-xlsx.html
---

## The problem

Audit extracts arrived as CSV files of hundreds of MB. They were converted to Excel in a Python notebook (`pandas.read_csv` + `to_excel`). That was slow, depended on whoever knew how to run it, and meant uploading financial data to a cloud environment.

## What I built

A web app that converts **inside the browser**, with no upload:

- An XLSX file is a ZIP of XML files. I **build the ZIP by hand** (local headers, data descriptors, central directory) and compress each sheet as a stream with the browser's native `CompressionStream('deflate-raw')`. I didn't use any library.
- The CSV is read as a stream too, and the file is written to disk while it's being generated. Result: **300 MB / 1.79 million rows in 71 s, with constant memory (~330 MB)**.
- Past 1,048,575 rows, a new sheet opens on its own.

## Decisions that aren't obvious from the code

- **Type is decided per column, not per cell.** A column with mixed types breaks `SUM`, sorting and pivot tables.
- **An integer with more than 10 digits never becomes a number.** I found this by opening the file in real Excel: 14-digit tax IDs were turning into `1.23E+13`. Ten digits still fit any money amount, and no ID number fits.
- **Dates stay as text**, so Excel doesn't swap day and month in `01/02/2026`.
- **Privacy by architecture.** Nothing leaves the machine, so the tool was approved for sensitive data without a classification debate.

## Validation

I opened the generated `.xlsx` in real Excel, through automation: 2 sheets (1,048,576 + 742,624 rows), **zero rows lost**, and `SUM` correct on the numeric columns.

## Try it

The [demo](../../demos/csv-para-xlsx/) uses the same engine, rewritten for this portfolio. A button generates a fictional 50k-row CSV with 14-digit IDs, so you can see the rule in action.
