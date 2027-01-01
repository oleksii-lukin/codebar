---
name: CodeBar
description: A consumer test report for engineering evidence
colors:
  sheet: "#fff6cc"
  banner: "#ffe27a"
  ink: "#1d2433"
  meets: "#1f6b3a"
  alert: "#a3271c"
  field-line: "#8a8466"
  ink-hover: "#38425a"
  rule: "#e8dfb8"
  paper: "#ffffff"
  highlight: "#fffae3"
typography:
  display:
    fontFamily: "Sofia Sans Semi Condensed"
    fontWeight: 800
    lineHeight: 1.06
  body:
    fontFamily: "Golos Text"
    fontSize: "1.125rem"
rounded:
  control: "10px"
  sheet: "14px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "14px 29px"
---

## Overview

A soft magazine take on a comparative test report: pale butter page, white rounded result sheets, calm ink.

## Colors

`sheet` is the page, `banner` the header and footer, `ink` text and actions. `meets` (green) marks a match, `alert`
(red) marks a gap, a red flag or a form error. Missing data stays neutral.

## Typography

Sentence-case Sofia Sans Semi Condensed for headlines; Golos Text for everything read. Both cover Cyrillic.

## Components

Tokens and the `headline`, `field`, `action`, `results`, `meets` and `misses` utilities live in `codebar-web/app/globals.css`.
Reports have two views: plain language for recruiters (default) and measurements for tech leads.

## Do's and Don'ts

- Do keep a word next to every mark; never rely on colour alone.
- Don't fill whole cells or rows with red; colour the words.
- Don't present sample data without the "invented candidates" caption, or show states the product cannot produce.
