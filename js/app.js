
//Completed gt-101,gt-102,gt-103,gt-104,gt105,gt-106
//TODO: render- functions, every time call api is a waste - equipment & loans -> move outside & pass as arg to func
/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from './dataService.js';
import { util } from './util.js'
const dialog =  document.querySelector("#checkout-dialog");


window.addEventListener("DOMContentLoaded", start);


/**
 * Render the equipment and loans.
 */

async function start() {
    await Promise.all([reloadUI(), renderCategories()]);

    document.querySelector("#checkoutForm").addEventListener("submit", submitLoan);    //loan checkout form
    document.querySelector("#categoryForm").addEventListener("submit", (e) => {        //select category form
        e.preventDefault();        
        activeCategory = e.target.elements.category.value;
        reloadUI();
    });
    dialog.addEventListener('click', (e) => { // close dialog by click on backdrop
        if (e.target === dialog) dialog.close();
    });

    //Debounce search results output
    let timer;
    document.querySelector("#item-name").addEventListener("input",  () => {
        const {item, category} = Object.fromEntries(new FormData(document.querySelector("#categoryForm")));

        clearTimeout(timer);

        timer = setTimeout(() => {return filterContent({item, category})}, 400);

    })
    // delegate events
    document.querySelector("#equipment-list").addEventListener("click", openCheckoutDialog); 
    document.querySelector("#active-loans-list").addEventListener("click", returnLoan); 
}
// Reload equipment and loan lists
function reloadUI() {
    renderEquipmentList();
    renderActiveLoans();
}

//TODO: refactor function - it works but item is shadowed and it is bit confusing - rewrite
// Filter items based on name/id and category
async function filterContent({item="", category=""} = {}) {
    const items  = await dataService.getEquipment();
    const re = new RegExp("^"+item+".*", "i"); //case insensitive item search
    const filtered =items.filter((item => (re.test(item.name) || re.test(item.id)) && (!category || item.category == category)));
    filtered.length > 0 ?
     equipmentView(filtered, document.querySelector("#equipment-list")) 
     : document.querySelector("#equipment-list").innerHTML = "<p>No equipment matching your search</p>";
}

let activeCategory = ""; //visible equipment filtering.
/**
 * Render the equipment list into the page.
 * This loads all equipment items from localStorage via dataService,
 * then creates HTML cards for each item.
 */
async function renderEquipmentList() {

    const container = document.getElementById('equipment-list');
    const items = await dataService.getEquipment();
    const visible = !activeCategory ? items : items.filter(item=>item.category === activeCategory);//category filter.

    equipmentView(visible, container);
    
}

// TODO: move replaceChildren into renderEquipmentList -- equipmentView must return  html template as string.
function equipmentView(eq=[], container) {
    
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
    container.replaceChildren(...equipment);// replace container - nodes to avoid duplicates
}


/**
 * Render the list of active loans into the page.
 * It also looks up the equipment name for each loan.
 */
async function renderActiveLoans() {
    const container = document.getElementById('active-loans-list');
    //Both promises need to be fulfilled to render list
    const [loans, equipment] = await Promise.all([dataService.getLoans(), dataService.getEquipment()]);

    loanView(loans,equipment, container);
}

function loanView(loans, equipment, container) {

    let overdueLoans = 0; // overdue loans counter
    const activeLoans = loans.filter(loan => loan.status === 'active');


    const loansList = activeLoans.map(loan => {
        let checkOverdue = util.isOverdue(loan.dueDate);
        if (checkOverdue) overdueLoans++; //increment total count
        const item = equipment.find(e => e.id === loan.equipmentId);

        return util.renderElement({tag: "div", classes: ["loan-card", `${checkOverdue?"overdue":""}`], children: [
        {tag: "h3", text: (item ? item.name : 'Unknown Equipment')},
        {
            tag:"p",
            children: 
            [
                {tag:"span",text: "Borrower: ", classes: ["bold-text"]},
                `${loan.borrowerName} (${loan.borrowerEmail})`
        ]},
        {
            tag:"p",
            children:
                [
                {tag:"span",text: "Due Date: ", classes: ["bold-text"]},
                `${loan.dueDate}`
        ]},
        {tag:"button", text: "Mark returned", classes: ["btn"], attributes: {"data-loan": loan.id}}
    ]});
    });
    if (loansList.length === 0) {
        loansList.push(util.renderElement({tag:'p', text: 'No active loans'}));
    }

    document.querySelector(".summary-pill").replaceChildren(util.renderElement({tag:'p',text:`${overdueLoans ? overdueLoans : 'No'} overdue loan${overdueLoans == 1 ? '' : 's'}`}));
    container.replaceChildren(...loansList);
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

//TODO: DO SOMETHING WITH res, it returns a loan so return val and throw err 
async function returnLoan(e) {
    const button = e.target.closest("button[data-loan]");

    if (!button) return;
    const res = await dataService.returnLoan(button.dataset.loan);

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



