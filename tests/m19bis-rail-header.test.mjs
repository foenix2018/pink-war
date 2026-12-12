import test from 'node:test';
import assert from 'node:assert/strict';
import {railHeaderTone} from '../dist/m19bis-rail-header.js';
import {RAIL_GATE,makeRailGate} from '../dist/m19bis-rail-plan.js';
import {height} from '../dist/m19bis-layout.js';

test('portique R-19: rouge fermé, ambre en mouvement, vert menthe dégagé',()=>{
 const gate=makeRailGate(height);
 assert.equal(railHeaderTone(gate.snapshot()),0xf63957);
 gate.start();gate.step(RAIL_GATE.duration*.4);
 assert.equal(railHeaderTone(gate.snapshot()),0xffae51);
 gate.step(RAIL_GATE.duration);
 assert.equal(railHeaderTone(gate.snapshot()),0x9fe0c6);
});
