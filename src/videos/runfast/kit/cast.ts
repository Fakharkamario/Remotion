// The cast. "You" is our own hero: cream head, orange tuft, tomato hoodie, teal jeans, lime sneakers.
import type {Look} from './Person';

export const YOU: Look = {skin: '#fff4e4', hair: 'tuft', hairColor: '#ff8a1f', top: '#ff4d3a', topStyle: 'hoodie', pants: '#1f7f8c', shoes: '#ffffff', shoeAccent: '#5fe04a', acc: ['backpack'], accColor: '#ffc93c'};
export const YOU_PJ: Look = {...YOU, top: '#8fc6ff', topStyle: 'shirt', pants: '#8fc6ff', acc: []};
export const SISTER: Look = {skin: '#fff4e4', hair: 'pigtails', hairColor: '#ff8a1f', top: '#ffd23f', topStyle: 'hoodie', pants: '#9b5de5', shoes: '#ff4f9a', shoeAccent: '#fff', acc: ['bow', 'blush'], accColor: '#ff4f9a'};
export const MOM: Look = {skin: '#ffd9b8', hair: 'bob', hairColor: '#ff8a1f', top: '#5b8def', topStyle: 'shirt', pants: '#2e3560', shoes: '#7a3e2e', acc: []};
export const CYCLIST: Look = {skin: '#c98b5e', hair: 'none', top: '#ffe14d', topStyle: 'shirt', pants: '#1d1d2e', legs: 'shorts', shoes: '#333', acc: ['shades']};
export const BUSDRIVER: Look = {skin: '#ffcfa1', hair: 'bald', hairColor: '#8b8b8b', top: '#6a8caf', topStyle: 'uniform', pants: '#2b3550', shoes: '#222', acc: ['mustache', 'glasses']};
export const RACER: Look = {skin: '#e8b48a', hair: 'slick', hairColor: '#1b1b1b', top: '#ffffff', topStyle: 'shirt', pants: '#222', shoes: '#222', acc: ['shades']};
export const COACH: Look = {skin: '#d69a6b', hair: 'cap', top: '#e9e9ef', topStyle: 'shirt', pants: '#2f6fe0', shoes: '#fff', acc: ['whistle', 'mustache'], hairColor: '#3a2515', accColor: '#2f6fe0'};
export const MAX: Look = {skin: '#a8714a', hair: 'spiky', hairColor: '#111', top: '#2f6fe0', topStyle: 'tank', pants: '#111a3a', legs: 'shorts', shoes: '#ffcf33', shoeAccent: '#111', acc: ['headband'], accColor: '#ff3b3b'};
export const LUNCHLADY: Look = {skin: '#f3c6a0', hair: 'bun', hairColor: '#b9b9c9', top: '#7fd1b9', topStyle: 'shirt', pants: '#556', shoes: '#fff', acc: ['apron', 'hairnet', 'glasses']};
export const OFFICER: Look = {skin: '#8d5a3b', hair: 'police', top: '#2a4a94', topStyle: 'uniform', pants: '#1b2448', shoes: '#111', acc: ['badge']};
export const NEIGHBOUR: Look = {skin: '#ffdcc2', hair: 'curly', hairColor: '#c94a2a', top: '#ff9ad5', topStyle: 'dress', pants: '#ff9ad5', legs: 'skirt', shoes: '#c0306a', acc: ['glasses']};
export const REPORTER: Look = {skin: '#f1c7a3', hair: 'short', hairColor: '#3b2a20', top: '#3a3f58', topStyle: 'jacket', pants: '#2a2d40', shoes: '#111', acc: ['tie'], accColor: '#e63946'};
export const KID1: Look = {skin: '#ffd2b0', hair: 'short', hairColor: '#6b3b1f', top: '#3ec1a5', topStyle: 'hoodie', pants: '#334', shoes: '#fff', acc: []};
export const KID2: Look = {skin: '#7b4a2e', hair: 'curly', hairColor: '#1b1110', top: '#ffb627', topStyle: 'shirt', pants: '#3a3a6a', shoes: '#e63946', acc: []};
export const KID3: Look = {skin: '#f6d3b5', hair: 'long', hairColor: '#f2c14e', top: '#c77dff', topStyle: 'shirt', pants: '#28304a', legs: 'skirt', shoes: '#333', acc: []};
