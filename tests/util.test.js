import { describe, expect, test, beforeEach, vi} from 'vitest';
import { util } from '../js/util.js';
import { afterEach } from 'node:test';

describe('util.renderElement', () => {
    test('builds the right tag', () => {
        const el = util.renderElement({tag: "h1"});
        expect(el.tagName).toBe('H1');
    })
    test('throws DOMException', () => {
        expect(() => util.renderElement({text: 'text'})).toThrow(DOMException);
    })
    test('sets text correctly and is never parsed as HTML', () => {
        const el = util.renderElement({tag: "div", text: "hello world!"});
        const el2 = util.renderElement({tag: "div", text: "<script>alert('alert!')</script>"});
        
        expect(el.textContent).toBe('hello world!');
        expect(el2.textContent).toBe("<script>alert('alert!')</script>")
    })
    test('sets classes correctly', () => {
        const el = util.renderElement({tag: "div", classes: ["a", "b"]});
        expect(el.classList.contains("a")).toBe(true);
        expect(el.classList.contains("b")).toBe(true);
    })
    test('sets attributes correctly', () => {
        const el = util.renderElement({tag: "div", attributes: {"data-item": "item1"}});
        expect(el.dataset.item).toBe("item1");
    })
    test('builds nested HTML structure properly', () => {
        const el = util.renderElement({tag: "div", text:'hello world!', children: [{tag: 'div',classes: ['div1']}, {tag: 'div'}, {tag: 'div'}]})
        const div = el.querySelector('.div1');
        expect(el.children.length).toBe(3);
        expect(div).not.toBeNull();       
    })
});
describe("isOverdue", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    })
    afterEach(() => {
        vi.useRealTimers();
    })
    test('dates comparisons', () => {
        const date = new Date("2026-12-02T12:00:00Z");
        vi.setSystemTime(date);

        expect(util.isOverdue('2026-11-29')).toBe(true);
        expect(util.isOverdue('2026-12-02')).toBe(false);
        expect(util.isOverdue('2026-12-03')).toBe(false);
    })
});
describe("Prevents DOM based XSS", () => {
    test('Detect XSS attack passed as URL attribute', () => {
        const xss1="http://www.some.site/page.html?default=<script>alert(document.cookie)</script>";
        const xss2="http://www.some.site/somefile.pdf#somename=javascript:attackers_script_here";
        const xss3="/page.html?default=<script>alert(document.cookie)</script>"
        const xss4="javascript:alert(1)";
        expect(() => util.renderElement({tag: 'a', attributes:{href: xss1}})).toThrow(TypeError);
        expect(() => util.renderElement({tag: 'a', attributes:{href: xss2}})).toThrow(TypeError);
        expect(() => util.renderElement({tag: 'a', attributes:{href: xss3}})).toThrow(TypeError);
        expect(() => util.renderElement({tag: 'img', attributes:{href: xss4}})).toThrow(TypeError);
    });
    test('Restrict on* attribute e.g. onclick, onerror', () => {
        expect(() => util.renderElement({tag: 'button', attributes: {onclick: 'alert("XSS")'}})).toThrow(DOMException);
        expect(() => util.renderElement({tag: 'button', attributes: {onmouseover: 'alert("XSS")'}})).toThrow(DOMException);
    });

}) 