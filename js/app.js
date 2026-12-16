
//Completed gt-101,gt-102,gt-103,gt-104,gt105,gt-106

/**
 * Application entry point for rendering equipment and loan data.
 * @module app
 */

import { dataService } from './dataService.js';
import { util } from './util.js';
import { validateDate, validateEmail, validateName } from './validate.js';
import { loanView, equipmentView } from './views.js';

const dialog =  document.querySelector("#checkout-dialog");
const loansContainer = document.querySelector('#active-loans-list');
const eqContainer = document.querySelector("#equipment-list");
const catForm = document.querySelector("#categoryForm");
const checkoutForm =document.querySelector("#checkoutForm");

const email = document.querySelector('#borrowerEmail');
const nameInput = document.querySelector('#borrowerName');
const returnDate = document.querySelector('#dueDate');

const backToTop = document.querySelector(".back-up-btn");
const csvBtn = document.querySelector("#csvBtn");

const debouncedFilter = util.debounce(filterContent, 300);



window.addEventListener("DOMContentLoaded", start);


/**
 * Render the equipment and loans.
 */

async function start() {

    await reloadUI();
    registerEvents();    
}

export async function fetchData () {
    return await Promise.all([dataService.getEquipment(), dataService.getLoans()]);  
}

function registerEvents() {
    checkoutForm.addEventListener("submit", processLoan);    //loan checkout form
    checkoutForm.addEventListener("input", validateCheckout)// validate on input
    dialog.addEventListener('click', closeDialog);
    catForm.addEventListener("input",searchEquipment);
    catForm.addEventListener('submit', searchEquipmentSubmit);
    backToTop.addEventListener('click', util.backToTop)

    // delegate events
    eqContainer.addEventListener("click", openCheckoutDialog); 
    loansContainer.addEventListener("click", returnLoan); 

    csvBtn.addEventListener("click", loansCSVdownload);
}

// Reload equipment and loan lists
async function reloadUI() {
    catForm.reset();
    const [equipmentList, loansList] = await fetchData();
    renderCategories();
    
    render(equipmentList, equipmentView, eqContainer);
    render({loans:loansList, eq: equipmentList},  loanView, loansContainer);
    
}

// Filter items based on name, id and category, where each value is optional
async function filterContent({item="", category=""} = {}) {

    //case insensitive item search, value at any position of a string.
    //Less restrictive regular expression more flexible search enables search by model.
    //now = item search?= sony -> Sony EOS FX7;  eos -> Sony EOS FX7 
    //before = item search?= sony -> Sony EOS FX7; eos -> NOT FOUND
    const eq = await dataService.getEquipment()
    const filtered = filterEquipment(eq, item, category)
    render(filtered, equipmentView, eqContainer);
}
export function filterEquipment (items, search="", category="") {
    const query = search.trim().toLowerCase();
    return items.filter(
        item => (item.name.toLowerCase().includes(query) || item.id.toLowerCase().includes(query)) &&
                (!category || item.category === category)
    );

}
//Debounce on item search, and instant on category select.
function searchEquipment(e) {
        
        const data = Object.fromEntries(new FormData(catForm));
        if (e.target.name === "item") {
            debouncedFilter(data);
        } else {
            debouncedFilter.cancel();
            filterContent(data); //GT-102
        }
}
function searchEquipmentSubmit(e) {
    e.preventDefault();
}

/**TODO: Update docs
 * Render view from template
 * view must be a function that takes data as argument and then is assigned to container argument;
 */

function render(data, view, container) {
    const htmlElements = view(data);
    container.replaceChildren(...htmlElements);
}

async function renderCategories() {

    const dropdown = document.querySelector("#category-filtering");
    const equipment = await dataService.getEquipment();
    const categories = Array.from(new Set(equipment.map(item => item.category)));// Extract categories
    
    const options = [util.renderElement({
        tag: "option",
        text: "All",
        attributes: {"value": ""}
        }),
        ...categories.map(
            cat => util.renderElement({tag: "option", text: cat, attributes: {value: cat}})
        )
    ];

    dropdown.replaceChildren(...options);  

}

export async function submitLoan(data) {

   let {equipmentId, borrowerName, borrowerEmail, dueDate} = data;
   equipmentId=equipmentId.trim();
   borrowerName=borrowerName.trim();
    borrowerEmail=borrowerEmail.trim()
    dueDate=util.formatDate(dueDate);
   if (!equipmentId || !borrowerName || !borrowerEmail || !dueDate) {
    throw new TypeError("Empty or missing fields.");
   }
   if (!util.isDateString(dueDate)) {
    console.error(dueDate)
    throw new TypeError("Incorrect date format.")
   }
   const newLoan = {
    equipmentId,
    borrowerName,
    borrowerEmail,
    dueDate
   }
   const res = await dataService.saveLoan(newLoan);

   return res;
}
async function processLoan(e) {
    const data = Object.fromEntries(new FormData(e.currentTarget)); // loan data
    await submitLoan(data);
    await reloadUI();
}

//M
async function returnLoan(e) {

    const button = e.target.closest("button[data-loan]");

    if (!button) return;
    await dataService.returnLoan(button.dataset.loan);
    reloadUI();

}

// Modal
function openCheckoutDialog(e) {
    const button = e.target.closest("button[data-item]");

    if(!button) return;
    const equipmentIdInput = document.querySelector("#checkout-item-id");
    const today = util.formatDate(Date.now());
    const maxReturn = util.maxReturnDate(60)
    checkoutForm.reset(); // clear form before open
    //returnDate.setAttribute('min',today);
    returnDate.setAttribute('max',maxReturn); // 60 days maximum loan-term.
    returnDate.value = today;
    dialog.showModal();// display checkout modal
    equipmentIdInput.value = button.dataset.item;// fill equipment-id hidden input 
}
function closeDialog(e) { // close dialog by click on backdrop
        if (e.target === dialog) dialog.close();
}
function validateCheckout(e){
        if (e.target===nameInput) {
            validateName(nameInput);
        } else if (e.target === email) {
            validateEmail(email);
        } else if (e.target === returnDate) {
            validateDate(returnDate);
        }
}

function initDownload(MIME, data, path) {

    const blob = new Blob([data], {type:MIME});
    const url = URL.createObjectURL(blob);    
    const a = util.renderElement({tag:'a', classes:['off'], attributes:{href: url, download: path}});

    document.body.appendChild(a);
    a.click();

    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

async function loansCSVdownload() {
    const fn = "geartrack-loans-"+util.formatDate(Date.now())+'.csv';
    try {
        const loans = await dataService.getLoans();
    const cols = Object.keys(loans[0]);
    const csv = util.formatCSV(util.objToCSVprep(cols, ...loans));

    initDownload('text/csv', csv, fn);
    } catch (e) {
        console.error(e.message);
        alert("Empty list -no items to export.");
    }
}








