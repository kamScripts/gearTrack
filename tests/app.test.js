import { describe, expect, test, beforeEach, vi} from 'vitest';
import { util } from '../js/util.js';
import { filterEquipment, submitLoan } from '../js/app.js';
import { afterEach } from 'node:test';
import { dataService, seedInitialData } from '../js/dataService.js';

const ITEMS = [
    { id: 'EQ-101', name: 'Canon EOS R6', category: 'Cameras', status: 'available' },
    { id: 'EQ-102', name: 'Sony FX3', category: 'Cameras', status: 'loaned' },
    { id: 'EQ-103', name: 'Manfrotto Tripod', category: 'Accessories', status: 'available' },
    { id: 'EQ-104', name: 'MacBook Pro 16"', category: 'Laptops', status: 'available' }
]
let res = [];

describe('Filtering (GT102-106)', () => {
    test('Item name starts with input ', () => {
        res = filterEquipment(ITEMS, "sony");
        expect(res.length).toBe(1);
        expect(res[0].name).toBe('Sony FX3');        
    });
    test('Item name includes input ', () => {
        res = filterEquipment(ITEMS, "eos");
        expect(res.length).toBe(1);
        expect(res[0].id).toBe('EQ-101');        
    });
    test('Item and Category both not empty', () => {
        res = filterEquipment(ITEMS, "mac", "Laptops");
        expect(res.length).toBe(1);
        expect(res[0].id).toBe('EQ-104');        
    });
    test('Filter based on category only', () => {
        res = filterEquipment(ITEMS, "", "Cameras");
        expect(res.length).toBe(2);
        expect(res[0].id).toBe('EQ-101');        
    });
    test('Both Fields are empty', () => {
        res = filterEquipment(ITEMS);
        expect(res.length).toBe(4);     
    });
    
});
describe('Debouncing GT-106', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });
    afterEach(() => {
        vi.useRealTimers();
    });
    test('does not call before delay', () => {
        const fn = vi.fn();
        const d = util.debounce(fn, 300);
        d();
        vi.advanceTimersByTime(299);
        expect(fn).toHaveBeenCalledTimes(0);
    });
    test('calls once after the delay', () => {
                const fn = vi.fn();
        const d = util.debounce(fn, 300);
        d();
        vi.advanceTimersByTime(300);
        expect(fn).toHaveBeenCalledOnce();
    });
    test('rapid calls collapse into one, with last argument', () => {
        const fn = vi.fn();
        const d = util.debounce(fn, 300);
        d('s');d('so');d('son');d('sony');
        vi.advanceTimersByTime(300);
        expect(fn).toHaveBeenCalledOnce();
        expect(fn).toHaveBeenCalledWith('sony');

    });
    test('debounce.cancel stops a call', () => {
        const fn = vi.fn();
        const d = util.debounce(fn, 300);
        d();
        d.cancel()
        vi.advanceTimersByTime(300);
        expect(fn).toHaveBeenCalledTimes(0);

    });
});
describe("submitLoan - test client side submitting", async () => {
    beforeEach(async () => {
        vi.useFakeTimers();
        localStorage.clear();
        seedInitialData();

        
    });
    afterEach(() => {
        vi.useRealTimers();
    })
    test("Submit new loan", async () => {

        const submitted = await submitLoan({
        equipmentId: 'EQ-102',
        borrowerName: 'Alex Root',
        borrowerEmail: 'alexroot@college.ac.uk',
        dueDate: '2026-01-15'
        });
        expect(await dataService.getLoans()).toHaveLength(2);
    });
});