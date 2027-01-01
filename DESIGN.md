---
name: CodeBar
description: A consumer test report for engineering evidence
colors:
  sheet: "#ffd400"
  ink: "#111111"
  stamp: "#c71f16"
  paper: "#ffffff"
  highlight: "#fff3a6"
typography:
  display:
    fontFamily: "Sofia Sans Extra Condensed"
    fontWeight: 900
    lineHeight: 0.9
  body:
    fontFamily: "Golos Text"
    fontSize: "1.125rem"
rounded:
  none: "0px"
components:
  button-primary:
    backgroundColor: "{colors.stamp}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "14px 29px"
---

## Overview

A comparative test report: yellow sheet, black masthead, ruled white result tables, one red action.

## Colors

`sheet` is the page field, `ink` carries text and 2px rules, `stamp` marks the action and failed criteria,
`highlight` marks the leading column.

## Typography

Uppercase condensed display for headlines and verdicts; Golos Text for everything read. Both cover Cyrillic.

## Components

Tokens and the `headline`, `field`, `action` and `results` utilities live in `codebar-web/app/globals.css`.

## Do's and Don'ts

- Do show measured value next to the bar.
- Don't add rounded cards, gradients or icon tiles.
- Don't present sample data without the "invented candidates" caption.
