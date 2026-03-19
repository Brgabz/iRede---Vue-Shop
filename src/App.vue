<template>
  <div :class="['min-h-screen transition-colors duration-300', isDark ? 'dark bg-slate-900' : 'bg-slate-50']">

    <header class="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <i class="pi pi-bolt text-white text-sm" />
          </div>
          <span class="font-black text-xl text-slate-800 dark:text-white tracking-tight">iRede<span class="text-indigo-500">Shop</span></span>
        </div>

        <div class="flex items-center gap-2">
          <Button
            :icon="isDark ? 'pi pi-sun' : 'pi pi-moon'"
            severity="secondary"
            text
            rounded
            v-tooltip="isDark ? 'Modo Claro' : 'Modo Escuro'"
            @click="isDark = !isDark"
          />

          <Button
            icon="pi pi-shopping-cart"
            severity="secondary"
            text
            rounded
            class="lg:hidden relative"
            @click="cartVisible = !cartVisible"
          >
            <template #default>
              <i class="pi pi-shopping-cart" />
              <Badge v-if="totalCartItems > 0" :value="totalCartItems" severity="danger" class="absolute -top-1 -right-1 !min-w-[18px] !h-[18px] !text-[10px]" />
            </template>
          </Button>
        </div>
      </div>
    </header>

    <Toast position="bottom-right" />

    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div class="flex gap-8">

        <main class="flex-1 min-w-0">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 class="text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-none">
                Destaques
              </h1>
              <p class="text-slate-500 dark:text-slate-400 mt-1 text-sm">{{ products.length }} produtos disponíveis</p>
            </div>
            <div class="flex items-center gap-2">
              <InputText
                v-model="searchQuery"
                placeholder="Buscar produto..."
                class="w-full sm:w-56"
                size="small"
              >
                <template #prefix><i class="pi pi-search text-slate-400" /></template>
              </InputText>
              <Select
                v-model="selectedCategory"
                :options="categories"
                placeholder="Categoria"
                class="w-36"
                size="small"
              />
            </div>
          </div>

          <div
            v-if="filteredProducts.length > 0"
            class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            <ProductCard
              v-for="product in filteredProducts"
              :key="product.id"
              :product="product"
              :cartItems="cartItems"
              @add-to-cart="addToCart"
            />
          </div>

          <div v-else class="flex flex-col items-center justify-center py-20 gap-4">
            <i class="pi pi-search text-4xl text-slate-300 dark:text-slate-600" />
            <p class="text-slate-500 dark:text-slate-400 font-semibold">Nenhum produto encontrado</p>
            <Button label="Limpar Filtros" severity="secondary" outlined size="small" @click="clearFilters" />
          </div>
        </main>

        <aside class="hidden lg:block w-80 flex-shrink-0">
          <div class="sticky top-24">
            <Card class="shadow-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800">
              <template #content>
                <ShoppingCart
                  :cartItems="cartItems"
                  @remove-item="removeFromCart"
                  @update-quantity="updateQuantity"
                  @clear-cart="clearCart"
                  @checkout="handleCheckout"
                  @go-to-products="cartVisible = false"
                />
              </template>
            </Card>
          </div>
        </aside>
      </div>
    </div>

    <Drawer
      v-model:visible="cartVisible"
      position="right"
      :header="undefined"
      class="!w-full sm:!w-96"
    >
      <ShoppingCart
        :cartItems="cartItems"
        @remove-item="removeFromCart"
        @update-quantity="updateQuantity"
        @clear-cart="clearCart"
        @checkout="handleCheckout"
        @go-to-products="cartVisible = false"
      />
    </Drawer>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue'
import { useToast } from 'primevue/usetoast'
import ProductCard from './components/ProductCard.vue'
import ShoppingCart from './components/ShoppingCart.vue'
import type { Product, CartItem } from './types'

const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Headphone Fortrek HBT1',
    price: 74.99,
    description: 'Drivers 40MM, Bluetooth 5.0, Preto',
    image: './src/img/Headphone Fortrek.jpg',
    category: 'Áudio',
    stock: 8,
  },
  {
    id: 2,
    name: 'Placa de Vídeo Zotac Geforce RTX 5060 TI',
    price: 4359.9,
    description: 'Zotac Geforce RTX 5060 TI Twin Edge Oc White, 16GB, GDDR7, 128-bit.',
    image: './src/img/Placa De Video.jpg',
    category: 'Perifericos',
    stock: 1,
  },
  {
    id: 3,
    name: 'Teclado Mecanico A+ Plus Gasket Cetus',
    price: 279.5,
    description: 'Teclado Mecanico A+ Plus Gasket Cetus, 98%, Led Branco, Switch Red Jerrzi, Bege, AK300.',
    image: './src/img/Teclado Mecanico.jpg',
    category: 'Periféricos',
    stock: 12,
  },
  {
    id: 4,
    name: 'Mouse Gamer Redragon Ebony Standard',
    price: 189.9,
    description: 'Mouse Gamer Redragon Ebony Standard, 24000DPI, 6 Botões, TRI-MODE, Preto.',
    image: './src/img/Mouse Gamer.jpg',
    category: 'Periféricos',
    stock: 0,
  },
  {
    id: 5,
    name: 'WebCam Intelbras FHD',
    price: 259.9,
    description: 'WebCam Intelbras, FHD, 1080p, USB, Preto.',
    image: '../src/img/WebCam.jpg',
    category: 'Vídeo',
    stock: 6,
  },
  {
    id: 6,
    name: 'SSD WD Green SN3000 500GB',
    price: 669.9,
    description: 'SSD WD Green, 500GB, M.2 2280, PCIe NVMe, Leitura 5000MMB/s, Gravação 4100MB/s.',
    image: './src/img/NVME.jpg',
    category: 'Armazenamento',
    stock: 20,
  },
  {
    id: 7,
    name: 'Monitor Gamer AOC 21.5"',
    price: 499.9,
    description: 'Monitor Gamer AOC, 21.5" Polegadas, VA, FHD, 1MS, 120Hz, Adaptive-Sync, HDMI/VGA.',
    image: './src/img/Monitor Gamer.jpg',
    category: 'Monitores',
    stock: 4,
  },
  {
    id: 8,
    name: 'Gabinete Gamer Aigo DarkFlash Durin D275M',
    price: 149.9,
    description: 'Gabinete Gamer Aigo DarkFlash Durin D275M, Com 3 Fans, Branco + Fonte Aigo DarkFlash 650W.',
    image: './src/img/Gabinete.jpeg',
    category: 'Periféricos',
    stock: 5,
  },
]

export default defineComponent({
  name: 'App',
  components: { ProductCard, ShoppingCart },

  setup() {
    const toast = useToast()

    const products = ref<Product[]>(MOCK_PRODUCTS)
    const cartItems = ref<CartItem[]>([])
    const isDark = ref(false)
    const cartVisible = ref(false)
    const searchQuery = ref('')
    const selectedCategory = ref<string | null>(null)

    const categories = computed(() => {
      const cats = [...new Set(products.value.map((p) => p.category))]
      return ['Todas', ...cats]
    })

    const filteredProducts = computed(() => {
      return products.value.filter((p) => {
        const matchSearch = p.name.toLowerCase().includes(searchQuery.value.toLowerCase())
        const matchCategory =
          !selectedCategory.value ||
          selectedCategory.value === 'Todas' ||
          p.category === selectedCategory.value
        return matchSearch && matchCategory
      })
    })

    const totalCartItems = computed(() =>
      cartItems.value.reduce((acc, item) => acc + item.quantity, 0)
    )

    const addToCart = (product: Product) => {
      const existing = cartItems.value.find((i) => i.product.id === product.id)
      if (existing) return
      cartItems.value.push({ product, quantity: 1 })
      toast.add({
        severity: 'success',
        summary: 'Adicionado!',
        detail: `${product.name} foi ao carrinho.`,
        life: 2500,
      })
    }

    const removeFromCart = (productId: number) => {
      cartItems.value = cartItems.value.filter((i) => i.product.id !== productId)
    }

    const updateQuantity = (productId: number, qty: number | null) => {
      const item = cartItems.value.find((i) => i.product.id === productId)
      if (item && qty !== null && qty >= 1) item.quantity = qty
    }

    const clearCart = () => {
      cartItems.value = []
    }

    const clearFilters = () => {
      searchQuery.value = ''
      selectedCategory.value = null
    }

    const handleCheckout = () => {
      toast.add({
        severity: 'info',
        summary: 'Em breve!',
        detail: 'Checkout será implementado na próxima sprint. 🚀',
        life: 3000,
      })
    }

    return {
      products,
      cartItems,
      isDark,
      cartVisible,
      searchQuery,
      selectedCategory,
      categories,
      filteredProducts,
      totalCartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      clearFilters,
      handleCheckout,
    }
  },
})
</script>
