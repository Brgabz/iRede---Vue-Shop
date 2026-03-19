<template>
  <div class="flex flex-col h-full">
    <div class="flex items-center justify-between mb-4 pb-4 border-b border-slate-200 dark:border-slate-700">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
          <i class="pi pi-shopping-cart text-white text-sm" />
        </div>
        <h2 class="text-lg font-black text-slate-800 dark:text-slate-100 tracking-tight">Carrinho</h2>
        <Badge v-if="totalItems > 0" :value="totalItems" severity="danger" />
      </div>
      <Button
        v-if="cartItems.length > 0"
        icon="pi pi-trash"
        severity="danger"
        text
        size="small"
        v-tooltip.left="'Esvaziar carrinho'"
        @click="confirmClear"
      />
    </div>

    <div v-if="cartItems.length === 0" class="flex-1 flex flex-col items-center justify-center py-10 gap-4">
      <div class="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
        <i class="pi pi-shopping-cart text-3xl text-slate-300 dark:text-slate-500" />
      </div>
      <div class="text-center">
        <p class="font-bold text-slate-500 dark:text-slate-400">Carrinho vazio</p>
        <p class="text-sm text-slate-400 dark:text-slate-500 mt-1">Adicione produtos para começar!</p>
      </div>
      <Button label="Ver Produtos" icon="pi pi-arrow-left" severity="secondary" outlined size="small" @click="$emit('go-to-products')" />
    </div>

    <div v-else class="flex-1 flex flex-col gap-3 overflow-y-auto max-h-[400px] pr-1">
      <TransitionGroup name="cart-item">
        <div
          v-for="item in cartItems"
          :key="item.product.id"
          class="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-700"
        >
          <img
            :src="item.product.image"
            :alt="item.product.name"
            class="w-14 h-14 rounded-lg object-cover flex-shrink-0"
          />
          <div class="flex-1 min-w-0">
            <p class="text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-1">{{ item.product.name }}</p>
            <p class="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mt-0.5">
              {{ formatPrice(item.product.price) }} /un
            </p>
            <div class="flex items-center justify-between mt-2">
              <InputNumber
                :modelValue="item.quantity"
                :min="1"
                :max="item.product.stock"
                showButtons
                buttonLayout="horizontal"
                incrementButtonIcon="pi pi-plus"
                decrementButtonIcon="pi pi-minus"
                :inputStyle="{ width: '36px', textAlign: 'center', padding: '4px', fontSize: '13px' }"
                class="qty-control"
                @update:modelValue="(val) => $emit('update-quantity', item.product.id, val)"
              />
              <span class="text-sm font-black text-slate-800 dark:text-slate-100">
                {{ formatPrice(item.product.price * item.quantity) }}
              </span>
            </div>
          </div>
          <Button
            icon="pi pi-times"
            severity="secondary"
            text
            rounded
            size="small"
            class="flex-shrink-0 !w-7 !h-7"
            @click="$emit('remove-item', item.product.id)"
          />
        </div>
      </TransitionGroup>
    </div>

    <div v-if="cartItems.length > 0" class="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
      <div class="flex justify-between text-sm text-slate-500 dark:text-slate-400 mb-2">
        <span>Subtotal ({{ totalItems }} itens)</span>
        <span>{{ formatPrice(subtotal) }}</span>
      </div>
      <div class="flex justify-between text-sm text-slate-500 dark:text-slate-400 mb-3">
        <span>Frete</span>
        <span :class="subtotal >= 150 ? 'text-green-500 font-semibold' : ''">
          {{ subtotal >= 150 ? 'Grátis 🎉' : formatPrice(19.9) }}
        </span>
      </div>
      <Divider class="my-2" />
      <div class="flex justify-between items-center mb-4">
        <span class="font-black text-slate-800 dark:text-slate-100 text-lg">Total</span>
        <span class="font-black text-indigo-600 dark:text-indigo-400 text-xl">
          {{ formatPrice(total) }}
        </span>
      </div>
      <Button label="Finalizar Pedido" icon="pi pi-check-circle" class="w-full font-bold" @click="$emit('checkout')" />
      <p v-if="subtotal < 150" class="text-xs text-center text-slate-400 mt-2">
        Faltam {{ formatPrice(150 - subtotal) }} para frete grátis
      </p>
    </div>

    <ConfirmDialog />
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, type PropType } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import type { CartItem } from '../types'

export default defineComponent({
  name: 'ShoppingCart',

  props: {
    cartItems: {
      type: Array as PropType<CartItem[]>,
      required: true,
    },
  },

  emits: ['remove-item', 'update-quantity', 'clear-cart', 'checkout', 'go-to-products'],

  setup(props, { emit }) {
    const confirm = useConfirm()

    const totalItems = computed(() =>
      props.cartItems.reduce((acc, item) => acc + item.quantity, 0)
    )

    const subtotal = computed(() =>
      props.cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0)
    )

    const total = computed(() => subtotal.value + (subtotal.value >= 150 ? 0 : 19.9))

    const formatPrice = (value: number): string =>
      value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

    const confirmClear = () => {
      confirm.require({
        message: 'Tem certeza que deseja remover todos os itens do carrinho?',
        header: 'Esvaziar Carrinho',
        icon: 'pi pi-exclamation-triangle',
        rejectLabel: 'Cancelar',
        acceptLabel: 'Sim, esvaziar',
        acceptClass: 'p-button-danger',
        accept: () => emit('clear-cart'),
      })
    }

    return { totalItems, subtotal, total, formatPrice, confirmClear }
  },
})
</script>

<style scoped>
.cart-item-enter-active,
.cart-item-leave-active {
  transition: all 0.3s ease;
}
.cart-item-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}
.cart-item-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

:deep(.qty-control .p-inputnumber-button) {
  width: 26px !important;
  height: 26px !important;
  padding: 0 !important;
}
:deep(.qty-control .p-inputtext) {
  font-weight: 700;
}
</style>
