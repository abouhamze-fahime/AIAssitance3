# Quote Studio project specification

## Problem Statement

As a US-based AI consultant, I receive quote requests from clients in different countries. I need to estimate the work, calculate a price at my USD hourly rate, and prepare a message in a currency the client recognizes. I also need to retrieve the exact price and message I saved when a client follows up.

## Solution

Quote Studio is a local single-page app with an estimator, a saved quote history, and a searchable exchange-rate table. The estimator starts with an **Effort estimate** based on project type and size. I can adjust the hours, review the **Labor estimate** in USD and the client's currency, and generate either a price range or a fixed-price quote. The app stores drafts and saved quotes in my browser. It fetches exchange rates online.

## User Stories

1. As a consultant, I want one local workspace, so that I can prepare a quote on my computer.
2. As a consultant, I want to enter the client's country of residence, so that the app can suggest a quote currency.
3. As a consultant, I want to change the country in a draft, so that I can correct it without re-entering the hours.
4. As a consultant, I want to choose website, chatbot, AI agent or agents, or workflow automation, so that the starting estimate reflects the project.
5. As a consultant, I want small, medium, and large size options with scope examples, so that I can pick a comparable starting point.
6. As a consultant, I want a lower and upper hour estimate, so that I can account for uncertainty.
7. As a consultant, I want to adjust either estimate bound, so that I can reflect the actual scope.
8. As a consultant, I want fractional hours and equal bounds, so that I can represent an estimate such as exactly 7.5 hours.
9. As a consultant, I want to see when the hours are invalid, so that I can correct them before copying or saving a quote.
10. As a consultant, I want new presets when I change project type or size, so that hours reflect the new scope.
11. As a consultant, I want estimates calculated at 30 USD per hour, so that identical effort has the same USD cost across countries.
12. As a consultant, I want to see the estimate in USD and the client's currency, so that I can compare the amounts.
13. As a consultant, I want a searchable table of rates in both directions, so that I can look up an exchange rate by name or code.
14. As a consultant, I want the date of the rates and a refresh control, so that I can check how current the conversion is.
15. As a consultant, I want cached rates when a refresh fails, so that I can keep working with the last available rates.
16. As a consultant, I want a USD quote option, so that I can prepare a quote when a local rate is unavailable.
17. As a consultant, I want an explicit USD selection to survive country edits, so that I can keep the intended quote currency.
18. As a consultant, I want to choose between a price range and a fixed price, so that I can decide how to present the proposal.
19. As a consultant, I want to add the client's name and project scope, so that the message can reflect the conversation.
20. As a consultant, I want to preview and copy the quote message, so that I can send it through my usual channel.
21. As a consultant, I want the draft to persist, so that I can resume my work after closing the page.
22. As a consultant, I want to save the quote with the country, amount, currency, and message, so that I can retrieve precisely what I prepared.
23. As a consultant, I want to read and copy a saved message after rates change, so that my record retains the original price.
24. As a consultant, I want to reopen an eligible saved quote as a revision, so that I can reuse the project details and pricing inputs.
25. As a consultant, I want the revision to use the latest available rate and show the original quoted amount, so that I can compare the two.
26. As a consultant, I want a prompt before a revision replaces unfinished work, so that I can keep my current draft.
27. As a consultant, I want the original and revised quotes in history, so that I can review both offers.
28. As a consultant, I want older saved messages to remain readable and copyable, so that I retain access to quotes created before revisions were available.

## Implementation Decisions

- Run as a local, buildless browser application with estimator, history, and exchange-rate views.
- Apply the same 30 USD **Hourly rate** regardless of **Country of residence**. Multiply the two hour bounds by the hourly rate to calculate the USD **Labor estimate**.
- Use the following preset hours. These are starting estimates that the consultant can adjust.

  | Project type | Small | Medium | Large |
  | --- | ---: | ---: | ---: |
  | Website | 8–16 | 20–40 | 45–80 |
  | Chatbot | 6–12 | 15–30 | 35–65 |
  | AI agent(s) | 12–24 | 28–55 | 60–110 |
  | Workflow automation | 5–10 | 12–25 | 30–60 |

- Require a country and two positive hour bounds with the minimum at or below the maximum. Restore preset hours when the project type or size changes. Keep user-entered hours when the country changes.
- Use the client's country to select the default **Quote currency**. Offer USD as an explicit override and preserve that choice across country changes.
- Fetch USD-based rates from ExchangeRate-API. Display the rate date, support manual refresh, and retain the last successful response in browser storage. Label a failed refresh and keep USD available when local conversion is unavailable.
- Support a range based on the **Labor estimate** or a user-entered fixed USD price. Convert from the USD basis to the selected **Quote currency**. Build a message from the scope and pricing, with an optional client name.
- Store the **Draft quote** and **Saved quotes** in browser local storage. A saved record captures the rendered message and quoted amount. New records also capture the editable inputs needed for a **Quote revision**.
- Recalculate revisions from the original USD basis with the latest available rate and display the original amount for reference. Ask before replacing an unfinished draft. Save the revision as a separate record.
- Keep older saved quotes readable and copyable. They lack the structured pricing and scope inputs required for revisions.

## Testing Decisions

- Use the application's public browser controls as the primary test entry point. Assert visible estimates, copy and save availability, messages, and history rather than internal functions.
- Supply deterministic exchange-rate responses at the network boundary. Cover success, refresh with changed rates, cached rates after failure, and USD when a local rate is missing.
- Exercise all project-type and size combinations, fractional hours, equal bounds, invalid bounds, preset resets, and the effect of country changes on hours and currency.
- Save a quote, reload the app in the same browser origin, and verify that the original message and amount persist. Reopen it as a revision, cancel and accept the replacement prompt, and verify that saving creates a separate record.
- Cover saved records from before revisions and the clipboard fallback. Use a separate live-provider smoke check for browser access and response compatibility.
- Existing verification used sample rates for pricing and revision behavior. The live rate request timed out during initial verification, and the browser preview was unavailable.

## Out of Scope

- Sending messages to clients, invoicing, or collecting payments.
- Country-based hourly rates, taxes, and third-party fees.
- Cloud hosting, user accounts, or cross-device synchronization.
- Recovering editable project details from older saved quote messages.

## Further Notes

- Saved quotes are tied to the browser and the origin used to open the application.
- Exchange rates can change between a saved quote and its revision. Each saved quote preserves the amount shown at the time of saving.
