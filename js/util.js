
export const util = {

    renderElement: function({tag,text, classes, attributes = {}, children = []} = {} ) {

        const element = document.createElement(tag);

        if (text !== undefined) {
            element.textContent = text;
        }
        if (classes) element.classList = classes.join(" ").trim();
        // check type of child and create appropriate node.
        for (const child of children) {
            
            let c;
            // Pass only element descriptors to recursive renderElement()
            if (child !== null && typeof child === 'object' && !(child instanceof Node)) {
                c = util.renderElement(child);
            } else { // Nodes, strings, numbers etc.
                c = child;
            }
            element.append(c);
        }
   
        for (const [key, value] of Object.entries(attributes)) {
            element.setAttribute(key, value);
        }
        return element;
    },
    isOverdue: function(date) {
        const today = new Date(Date.now());
        const returnDate = new Date(date);
        return returnDate < today;
    },

}
