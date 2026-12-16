import { util } from "./util.js"; 

export function equipmentView(eq=[]) {
    let resultCount = document.querySelector("#result-count");
    const el = util.renderElement({tag:'span',text: `${eq.length} items found.`, classes:['badge']});

    if (!eq.length) {
        resultCount.replaceChildren(util.renderElement({tag: "span", text: '0 Items found', classes: ["badge"]}))
        return [util.renderElement({
            tag: "li",
            classes: ["bold-text"],
            text: "No Equipment Found."
        })]
    }
    const equipment = eq.map(item => {
        // Content of product-card
        const content = [
            {tag: "h3", text: item.name},
            {tag: "span", text: item.category, classes: ["badge"]},
            {tag: "p",
             text: "Status: ",
            children: [{tag: "span", text: item.status, classes: ["bold-text"]}]
                            }, 
        ];
        // Add checkout button
        if (item.status === "available") {
        content.push({
            tag: "button",
            text: "Checkout",
            classes: ["btn"],
            attributes: {"data-item": item.id}
        });        
        }
        // return product-card
        return util.renderElement({
            tag: "li",
            classes: ["equipment-card", `status-${item.status}`],
            children: content
        });
    });
    
    resultCount.replaceChildren(el);
    return equipment;
}

export function loanView({loans=[], eq=[]}={}) {

    let overdue = 0; // overdue loans counter
    let elementsList = loans
    .filter(loan => loan.status === 'active')
    .map(loan => {
        if (util.isOverdue(loan.dueDate)) overdue++;
        return loanComponent(loan, eq);
    })
    summaryOverdue(elementsList, overdue)

    return elementsList;
}
function summaryOverdue(loansList, overdueLoans) { 
    let summary = ""
    if (loansList.length === 0) {
        summary = "No active loans"
    } else {
        summary = `${overdueLoans ? overdueLoans : 'No'} overdue loan${overdueLoans == 1 ? '' : 's'}`
    }
    const parentElement = document.querySelector(".summary-container");
    const summaryPill = util.renderElement({tag: "span", text: summary, classes: ["badge", `${overdueLoans? 'warning' : 'positive'}`]});
    parentElement.replaceChildren(summaryPill);
}

function loanComponent(loan, equipment) {
        
        const item = equipment.find(e => e.id === loan.equipmentId);

        const view = {
            tag: "article",
            classes: [
                "loan-card", `${util.isOverdue(loan.dueDate) ?"overdue":""}`
            ],
            children: [
                {tag: "h3", text: (item ? item.name : 'Unknown Equipment')},
                {tag:"p", children: [
                        {tag:"span",text: "Borrower: ", classes: ["bold-text"]},
                        `${loan.borrowerName} (${loan.borrowerEmail})`
                    ]
                },
                {tag:"p", children: [
                        {tag:"span",text: "Due Date: ", classes: ["bold-text"]},
                        `${loan.dueDate}`
                    ]
                },
                {tag:"button", text: "Mark returned", classes: ["btn"], attributes: {
                    "data-loan": loan.id}
                }
            ]
        };

        return util.renderElement(view);
}

