// 设置页停在哪一组:顶上的头像直接打开"我的"。下次打开还在上次那一组。
import { ref, watch } from 'vue'
import { getItem, setItem } from '../storage'

export type SettingsTab = 'me' | 'channel' | 'server'

const saved = getItem('settingsTab')
export const settingsTab = ref<SettingsTab>(saved === 'me' || saved === 'server' ? saved : 'channel')
watch(settingsTab, (tab) => setItem('settingsTab', tab))
