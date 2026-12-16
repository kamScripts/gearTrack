# ADR0001-Security Refactor - Render UI from element descriptors instead of string Interpolation

- Status: Accepted
- Related backlog: GT-103

## Context
GT-103 requires to secure application against DOM-based XSS attacks. 
GearTrack UI currently is using raw template literals injected directly into innerHTML. The innerHTML property may be used as a vector for cross-site scripting (XSS) attacks.

## Alternatives
1. HTML Escaping: Create helper function which replaces risky characters ('&','<','>', '"', "'") with html entities and use for every user provided content passed to innerHTML.
2. Trusted Types:  prevents DOM-XSS by enforcing input, passed to DOM APIs like innerHTML, to go through user-defined transformation function before passing to DOM API. This API enforces policies, user still need to define transformation function.

## Decision
 -  The UI rendering functions in app.js (renderEquipmentList, renderActiveLoans, and renderCategories) build the DOM nodes through util.renderElement.

 - The User-provided values are only inserted as text (textContent/text nodes) and never parsed as HTML. The util.renderElement builds DOM elements from descriptors (tag, text, classes, attributes, children), plain objects describing DOM structure.

 - The Attributes property of a descriptor receives only values like equipment ID, which never come from the User. Currently, the innerHTML property is used only when is harmless, to render static text like empty states (equipment list, active loans) and computed counts like the active loans summary pill.

## Consequences

### Positives

 - **Control:** DOM elements construction is enclosed inside util.renderElement.
 - **Safety by construction:** User-provided values are inserted through textContent or createTextNode properties, so data is always displayed as string literals. 
 - **No Dependencies:** Does not require external libraries or Content Security Policy configuration and relies only on DOM API supported in all browsers.
 - **Testability:** Unit tests in util.test.js prove GT-103 acceptance criteria.



### Negatives


 - **Readability:** Verbose element descriptors are less readable than interpolated string inside innerHTML.
 - **Attribute security by convention:** util.renderElement does not validate attributes. Currently only application-generated data is parsed as attributes, but future application grow may reintroduce XSS risk if attributes will rely on untrusted data.
 - **Remaining innerHTML use:** Static messages (empty states and overdue summary pill) are rendered as innerHTML harmless but inconsistent may encourage bad practice in future development.
 
 
# ADR0002 - Overdue Loan Highlight & Notification

 - status: Accepted
 - related backlog: GT-105

## Context

Application requires a feature that highlights and counts overdue loans. Loan cards 
Visually flag active loans past their return date and display an overdue warning counter on the dashboard.

**Acceptance Criteria:**
- Compare dueDate against the current date on render.
- If dueDate is earlier than today, add an .overdue class to the loan card (styled with red border/background tint).
- Display an status summary pill at the top of the Active Loans panel showing X Overdue Loans.