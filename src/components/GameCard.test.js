
import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import GameCard from './GameCard.vue'

describe('GameCard.vue', () => {
    it('renders game title correctly', () => {
        const game = {
            id: 1,
            titulo: 'Test Game',
            imagenUrl: 'test.jpg',
            generos: ['Action', 'Adventure'],
            precio: 59.99
        }

        const wrapper = mount(GameCard, {
            props: {
                game: game
            },
            global: {
                stubs: ['router-link']
            }
        })

        expect(wrapper.text()).toContain('Test Game')
        // Description is not rendered in card, genres are
    })

    it('renders discount badge correctly', () => {
        const game = {
            id: 2,
            titulo: 'Game 2',
            imagenUrl: 'test2.jpg',
            descuento: 20
        }

        const wrapper = mount(GameCard, {
            props: { game: game },
            global: { stubs: ['router-link'] }
        })

        expect(wrapper.find('.discount-badge').exists()).toBe(true)
        expect(wrapper.text()).toContain('-20%')
    })
})
