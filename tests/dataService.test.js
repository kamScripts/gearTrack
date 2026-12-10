
import { describe, expect, test, beforeEach, vi} from 'vitest';
import {STORAGE_KEYS, seedInitialData, dataService } from "../js/dataService.js";

const ITEMS = [
    { id: 'EQ-101', name: 'Canon EOS R6', category: 'Cameras', status: 'available' },
    { id: 'EQ-102', name: 'Sony FX3', category: 'Cameras', status: 'loaned' },
    { id: 'EQ-103', name: 'Manfrotto Tripod', category: 'Accessories', status: 'available' },
    { id: 'EQ-104', name: 'MacBook Pro 16"', category: 'Laptops', status: 'available' }
]


describe('dataService unit test', async () => {
    beforeEach(async ()=>{
        localStorage.clear();
        seedInitialData();
        
    });

    test('seeds data correctly', async () => {
        
        const data = await dataService.getLoans();
        expect(data.length).toBe(1);
        expect(data[0].equipmentId).toBe(ITEMS[1].id);       
    })
    test('Return loans', async () => {
        
        const [loan] = await dataService.getLoans()
        const returned = await dataService.returnLoan(loan.id);
        
        expect(returned).not.toBeNull();
        expect(returned.status).toBe('returned');

        expect(await dataService.getLoans()).toHaveLength(0);

        const archive = JSON.parse(localStorage.getItem(STORAGE_KEYS.RETURNED));
        expect(archive).toHaveLength(1);

        const eq = await dataService.getEquipment();
        expect(eq.find(e => e.id === loan.equipmentId).status).toBe('available');
    });
    test('returnLoans returns null for unknown load ID', async () => {
        const returned = await dataService.returnLoan('9999');
        const loans = await dataService.getLoans();
        expect(returned).toBeNull();
        expect(loans).toHaveLength(1);
    })
})



