const URL_ATTRIBUTES = new Set(['href', 'src', 'srcset', 'action', 'formaction', 'data']);
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

const isSafeURL = (str) => {
    let url;
    try {
        url= new URL(str, document.baseURI);
    } catch (e) {
        // catch incorrect URI
        if (e instanceof TypeError) {
            return false
        } else { // Rethrow anything else
            throw e;
        }
    }
    return ALLOWED_PROTOCOLS.has(url.protocol);
}


export const util = {
    /**
    * Build a DOM element from a description, recursively building nested elements.
    * 
    * Text value is set with textContent property to avoid parsing as html
    * 
    * @param {Object} [descriptor={}] - Description of the DOM element to build. 
    * @param {string} [descriptor.tag] - HTML tag name.
    * @param {string} [descriptor.text] - Text content.
    * @param {Array<string>} [descriptor.classes] - CSS class names.
    * @param {Object<string, string|number|boolean>} [descriptor.attributes] - HTML Attributes except class attribute.
    * @param {Array<Object|Node|string|number>} [descriptor.children] - List of Element's content.
    * @returns {HTMLElement} New html element.
    * @throws InvalidNodeTypeError
     */
    renderElement: function({tag,text, classes, attributes = {}, children = []} = {} ) {

        if (tag === undefined) throw new DOMException('html tag undefined', 'InvalidNodeTypeError');

        const element = document.createElement(tag);
            
        if (text !== undefined) {
            element.textContent = text;
        }
        if (classes) element.className = classes.join(" ").trim();
        // check type of child and create appropriate node.
        for (const child of children) {
            
            let c;
            // Pass only element descriptors to recursive renderElement()
            if (child !== null && typeof child === 'object' && !(child instanceof Node)) {
                c = util.renderElement(child);
            } else if (child instanceof Node) {
                c = child.cloneNode(true); // Deep copy of node 
            } else { //strings, numbers etc.
                c = document.createTextNode(child);
            }
        
            element.appendChild(c);
        }
   
        for (let [key, value] of Object.entries(attributes)) {
            key = key.toLowerCase();
            if (key.startsWith('on')) {
                throw new DOMException('on* attributes not allowed', 'NotSupportedError');
            }
            if (URL_ATTRIBUTES.has(key)) {               
                if (!isSafeURL(value)) {
                    throw new TypeError('Malformed or incorrect URL');
                }   
            }
            if (value === false || value === null || value === undefined) {
                continue
            };
            if (value === true) {
                element.setAttribute(key, "")
            }else {
            element.setAttribute(key, value);
        }
        }
        return element;
    },
    /**
     * Checks if a particular date is in a past. 
     * 
     * @param {string|Date} date - ISO string or Date object.
     * @returns {boolean} - True if a date is before today.
     */
    isOverdue: function(date) {
        const today = new Date(Date.now()).setHours(0,0,0,0);
        const returnDate = new Date(date).setHours(0,0,0,0);

        return returnDate < today;
    },
    debounce: function(fn, ms) {
        let timer;
        let debounced = (...args) => {
            clearTimeout(timer);
            timer = setTimeout(() => fn(...args), ms);
        }
        debounced.cancel = () => clearTimeout(timer);
        return debounced;
    },
    formatDate: function(d) {
        const date = new Date(d);
        const day = date.getDate();
        const month = date.getMonth()+1;
        const year = date.getFullYear();
        
        return `${year}-${month.toString().padStart(2,"0")}-${day.toString().padStart(2,"0")}`;
    },
    maxReturnDate: function(maxInDays) {
        let today = new Date(Date.now());
        const maxReturn = today.setDate(today.getDate() + maxInDays);

        return this.formatDate(maxReturn)

    },
    backToTop: function() {
        window.scrollTo({top:0, behavior:'smooth'});
    },
    isDateString: function(value) {
        return /^\d{4}-\d{1,2}-\d{1,2}$/.test(value);
    },
    formatCSV: function(data) {
        const dt = [...data].map(row => row.join(',')).join('\n') + "\n";
        return dt;
    },
    objToCSVprep(headers, ...data) {
        const res = [[...headers]];
        for (const entry of data) {
            const row = headers.map(col => entry[col]);
            res.push(row);            
        }
        return res;            
    }
}
