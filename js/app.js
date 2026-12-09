
//Completed gt-101,gt-102,gt-103,gt-104,gt105,gt-106

/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from './dataService.js';
import { util } from './util.js'

const dialog =  document.querySelector("#checkout-dialog");
const loansContainer = document.querySelector('#active-loans-list');
const eqContainer = document.querySelector("#equipment-list");

const cache = {equipment: [], loans : []}

window.addEventListener("DOMContentLoaded", start);


/**
 * Render the equipment and loans.
 */

async function start() {
    await Promise.all([reloadUI(), renderCategories()]);

    document.querySelector("#checkoutForm").addEventListener("submit", submitLoan);    //loan checkout form
    
    dialog.addEventListener('click', (e) => { // close dialog by click on backdrop
        if (e.target === dialog) dialog.close();
    });

    //Debounce search results output
    let timer;
    document.querySelector("#categoryForm").addEventListener("input",  (e) => {
        e.preventDefault()
        const {item, category} = Object.fromEntries(new FormData(document.querySelector("#categoryForm")));
        activeCategory = category;

        clearTimeout(timer);

        timer = setTimeout(() => {return filterContent({item, category})}, 400);

    })
    // delegate events
    eqContainer.addEventListener("click", openCheckoutDialog); 
    loansContainer.addEventListener("click", returnLoan); 
}
async function fetchData () {
    return await Promise.all([dataService.getEquipment(), dataService.getLoans()]);   
}

// Reload equipment and loan lists
async function reloadUI() {
    const [equipmentList, loansList] = await fetchData();
    cache.equipment = equipmentList;
    cache.loans = loanView
    const views = [
        [equipmentList, equipmentView, eqContainer],
        [loansList,  loanView, loansContainer]
    ];
    for (const view of views) render(...view)
}

//TODO: refactor function - it works but item is shadowed and it is bit confusing - rewrite
// Filter items based on name/id and category
function filterContent({item="", category=""} = {}) {

    const re = new RegExp("^"+item+".*", "i"); //case insensitive item search
    const filtered =cache.equipment.filter(
        (item => (re.test(item.name) || re.test(item.id)) && (!category || item.category == category))
    );

    if (filtered) {
        render(filtered, equipmentView, eqContainer);
    } else {

    }

    filtered.length > 0 ?
     equipmentView(filtered, eqContainer) 
     : eqContainer.innerHTML = "<p>No equipment matching your search</p>";
}

let activeCategory = ""; //visible equipment filtering.
/**TODO: Update docs
 * Render the equipment list into the page.
 * This loads all equipment items from localStorage via dataService,
 * then creates HTML cards for each item.
 */

async function render(data, view, container) {
    const htmlElements = view(data);
    container.replaceChildren(...htmlElements);
}

function equipmentView(eq=[]) {
    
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
    const el = util.renderElement({tag:'span',text: `${equipment.length} items found.`, classes:['badge']})
    document.querySelector("#result-count").replaceChildren(el);
    return equipment;
}

function loanView(loans=[]) {

    let overdueLoans = 0; // overdue loans counter
    const activeLoans = loans.filter(loan => loan.status === 'active');


    const loansList = activeLoans.map(loan => {
        let checkOverdue = util.isOverdue(loan.dueDate);
        if (checkOverdue) overdueLoans++; //increment total count
        const item = cache.equipment.find(e => e.id === loan.equipmentId);

        const view = {
            tag: "article",
            classes: [
                "loan-card", `${checkOverdue?"overdue":""}`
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
    });
    // Add message if list is empty
    const summContainer = document.querySelector(".summary-container");
    let summary = ""
    if (loansList.length === 0) {
        summary = "No active loans"
    } else {
        summary = `${overdueLoans ? overdueLoans : 'No'} overdue loan${overdueLoans == 1 ? '' : 's'}`
    }
    const summaryPill = util.renderElement({tag: "span", text: summary, classes: ["badge"]});
    summContainer.replaceChildren(summaryPill);
    

    return loansList;
}

// Modal
function openCheckoutDialog(e) {
    const button = e.target.closest("button[data-item]");

    if(!button) return;
    const equipmentIdInput = document.querySelector("#checkout-item-id");

    dialog.showModal();// display checkout modal
    equipmentIdInput.value = button.dataset.item;// fill equipment-id hidden input   

}

async function submitLoan() {
   const data = Object.fromEntries(new FormData(document.querySelector("#checkoutForm"))); // loan data

   await dataService.saveLoan(data);

   //update ui
   reloadUI();
   
}

//
async function returnLoan(e) {
    const button = e.target.closest("button[data-loan]");

    if (!button) return;
    await dataService.returnLoan(button.dataset.loan);

    reloadUI();
}

async function renderCategories() {
    const dropdown = document.querySelector("#category-filtering");

    const equipment = await dataService.getEquipment();
    const categories = Array.from(new Set(equipment.map(item => item.category)));// Extract categories
    
    const options = [util.renderElement({
        tag: "option",
        text: "All",
        attributes: {"selected": true, "value": ""}
        }),
        ...categories.map(
            cat => util.renderElement({tag: "option", text: cat, attributes: {value: cat}})
        )
    ];

    
    dropdown.replaceChildren(...options);  

}
function infoPara (message) {
    return util.renderElement({tag: 'p', text: message});
}



