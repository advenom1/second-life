# Second Life: repair it or replace it?

**Track:** Agentic Commerce · **Challenge:** idealo, Most Creative Use of the idealo MCP

**Try it:** https://claude.ai/artifact/4ggc9xrXqmRDAcMSTeMcDs (five example devices with saved idealo results; the live version runs on our demo laptop)
**Code:** https://github.com/advenom1/second-life

## The problem

When a phone battery dies, a screen cracks or a washing machine stops draining, most people have no idea whether a repair is worth it. They guess, and they usually buy new. That costs them money and sends working devices to the e-waste pile. No shopping site answers this question for them, because a price comparison only ever compares buying with buying.

## What Second Life does

You type in the broken device, what's wrong and how old it is. An agent then works through idealo's commerce data and gives you one clear verdict: **Repair it**, **Replace it now**, **Replace it, but wait**, or **Switch model**. Every number behind the verdict is one click away.

The answer is organised around the four questions a customer actually has:

- **Verdict:** the decision in one sentence, three reasons, and the price of each option.
- **What it costs:** the spare part (price, shipping, merchant rating, plus a labour estimate), the replacement, a better-value alternative, and what testers say about the device we recommend.
- **Will it last?:** future-proofing (*Zukunftssicherheit*). A repair only postpones the next purchase, so we compare "repair now, buy new later" with "buy new now" over the same span of years, as a timeline. We also check whether a successor model is about to launch.
- **When & where:** an interactive 30-day price chart you can read day by day, and whether the part or the new device is cheaper on idealo in Austria, France, Italy or Spain.

## How idealo's data drives the result

| idealo MCP tool | What it decides |
|---|---|
| `search_products` | Finds the exact spare part for the exact model (filtering out the wrong generation, Mini/Pro variants), the replacement, newer alternatives, product photos and test grades |
| `get_product_offers` | The real part price, shipping, merchant and rating |
| `get_product_price_history` | The true lowest price today (we found the offer list sometimes misses the cheapest merchant), the 30-day chart, and whether to buy now or wait |
| `get_product_details` | Pros, cons and test reports for the recommended device, and energy labels for appliances |
| `country` parameter (DE, AT, FR, IT, ES) | The cross-border check: the same part or device on idealo in four other countries |

All arithmetic (totals, the long-run comparison, savings abroad) is done in code, not by the language model, so the numbers on screen add up.

## What makes it unexpected

- It uses a price-comparison platform to help people **not** buy, when not buying is the better choice, and to buy the right thing at the right moment and place when it isn't.
- It treats a spare part and a new device as two offers for the same need: keep using a working device.
- Future-proofing compares both paths fairly over the same time span, instead of a misleading "cost per year".
- It uses idealo's multi-country catalogue to answer a question idealo.de alone can't.

## Who it's for

Anyone with a broken phone, laptop, vacuum or household appliance, and in future idealo itself: a "Repair or replace?" button on product and spare-part pages.

## Built with

Claude Code as the agent, connected to the idealo MCP; a small Node.js server; one HTML page with hand-built charts and no frameworks.

## Example results (idealo data, 27 Nov 2026)

- **Samsung Galaxy S21, shattered screen → Switch model.** The repair costs 229 € with fitting, but the S21 no longer gets security updates. A Galaxy S25 costs 538,98 € (test grade 1,8 from 27 tests), and on idealo France it is 361,88 € today from a Cdiscount marketplace seller.
- **iPhone 13, worn battery → Repair it.** An original battery costs 59,99 €; over the next 6 years "repair now, buy later" comes to 399,94 € against 599,90 € for an iPhone 16e now.
- **Unknown device (a made-up smart toaster) → Replace it now.** No spare part exists, so it recommends a tester-rated smart toaster at its 30-day low.

## Honest limits

- Fitting costs and years of use are estimates, marked as such on the page.
- Shipping costs for orders from abroad aren't included; the page tells the customer to check them.
- A fresh analysis takes about 40–60 seconds and around 20–25 idealo calls.
