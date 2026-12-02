import { describe, expect, it, test} from 'vitest';
import { util } from '../js/util.js';

describe('util.renderElement', () => {
    test('builds the right tag', () => {
        const el = util.renderElement({tag: "h1"});
        expect(el.nodeName).toBe('H1')
    })
})