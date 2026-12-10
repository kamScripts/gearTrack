import { describe, expect, test, beforeEach, vi} from 'vitest';
import { util } from '../js/util.js';

import { afterEach } from 'node:test';

import { describe, expect, test, beforeEach, vi} from 'vitest';
import { filterEquipment, fetchData } from '../js/app.js';
import { afterEach } from 'node:test';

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