<script setup lang="ts">
// 一句带颜文字的话:颜文字只给眼睛看,读屏不念那一串符号
import { computed } from 'vue'
import { faceParts } from '../i18n'

const props = defineProps<{ text: string }>()
const parts = computed(() => faceParts(props.text))
</script>

<template>
  <template v-for="(s, i) in parts" :key="i"><span v-if="i % 2" class="face" aria-hidden="true">{{ s }}</span><template v-else>{{ s }}</template></template>
</template>
