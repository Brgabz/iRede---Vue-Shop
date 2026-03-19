<template>
  <Card class="product-card h-full flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
    <template #header>
      <div class="relative overflow-hidden bg-slate-100 h-48">
        <img
          :src="product.image"
          :alt="product.name"
          class="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
        />
        <Tag
          :value="product.category"
          severity="secondary"
          class="absolute top-3 left-3 !text-xs font-semibold uppercase tracking-wider"
        />
        <div
          v-if="product.stock < 5 && product.stock > 0"
          class="absolute top-3 right-3 bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full"
        >
          Restam {{ product.stock }}!
        </div>
        <div
          v-if="product.stock === 0"
          class="absolute inset-0 bg-black/50 flex items-center justify-center"
        >
          <span class="text-white font-bold text-lg tracking-widest uppercase">Esgotado</span>
        </div>
      </div>
    </template>

    <template #title>
      <h3 class="text-base font-bold text-slate-800 line-clamp-1 leading-snug">{{ product.name }}</h3>
    </template>

    <template #subtitle>
      <p class="text-sm text-slate-500 line-clamp-2 mt-1 leading-relaxed">{{ product.description }}</p>
    </template>

    <template #content>
      <div class="flex items-end justify-between mt-3">
        <div>
          <span class="text-xs text-slate-400 uppercase tracking-wider">Preço</span>
          <p class="text-2xl font-black text-indigo-600">
            {{ formatPrice(product.price) }}
          </p>
        </div>
        <div class="flex items-center gap-1">
          <i class="pi pi-star-fill text-amber-400 text-sm" v-for="n in 5" :key="n" />
        </div>
      </div>
    </template>

    <template #footer>
      <Button
        :disabled="product.stock === 0 || isInCart"
        :icon="isInCart ? 'pi pi-check' : 'pi pi-shopping-cart'"
        :label="isInCart ? 'No Carrinho' : 'Adicionar'"
        :severity="isInCart ? 'success' : 'primary'"
        class="w-full font-semibold transition-all duration-200"
        @click="$emit('add-to-cart', product)"
      />
    </template>
  </Card>
</template>

<script lang="ts">
import { defineComponent, computed, type PropType } from 'vue'
import type { Product, CartItem } from '../types'

export default defineComponent({
  name: 'ProductCard',

  props: {
    product: {
      type: Object as PropType<Product>,
      required: true,
    },
    cartItems: {
      type: Array as PropType<CartItem[]>,
      required: true,
    },
  },

  emits: ['add-to-cart'],

  setup(props) {
    const isInCart = computed(() =>
      props.cartItems.some((item) => item.product.id === props.product.id)
    )

    const formatPrice = (value: number): string =>
      value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

    return { isInCart, formatPrice }
  },
})
</script>
