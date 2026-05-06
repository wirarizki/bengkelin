import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/config/supabase'
import { useNotificationStore } from '@/stores/notificationStore'
import { formatRupiah } from '@/lib/utils'
import type { ServiceOrder, ServiceItem } from '@/types'

interface TrackingState {
  order: ServiceOrder | null
  serviceItems: ServiceItem[]
  pendingItems: ServiceItem[]
  isLoading: boolean
  error: string | null
}

export function useServiceTracking(orderId: string | undefined) {
  const [state, setState] = useState<TrackingState>({
    order: null,
    serviceItems: [],
    pendingItems: [],
    isLoading: true,
    error: null,
  })
  const { addNotification } = useNotificationStore()

  const fetchOrderData = useCallback(async () => {
    if (!orderId) return
    setState((s) => ({ ...s, isLoading: true }))

    const [{ data: order, error: oErr }, { data: items, error: iErr }] =
      await Promise.all([
        supabase
          .from('service_orders')
          .select('*, workshop:workshops(*), vehicle:vehicles(*)')
          .eq('id', orderId)
          .single(),
        supabase
          .from('service_items')
          .select('*')
          .eq('order_id', orderId)
          .order('created_at'),
      ])

    if (oErr || iErr) {
      setState((s) => ({
        ...s,
        isLoading: false,
        error: (oErr || iErr)!.message,
      }))
      return
    }

    setState({
      order: order as ServiceOrder,
      serviceItems: (items ?? []) as ServiceItem[],
      pendingItems: ((items ?? []) as ServiceItem[]).filter(
        (i) => i.approval_status === 'pending'
      ),
      isLoading: false,
      error: null,
    })
  }, [orderId])

  useEffect(() => {
    if (!orderId) return

    fetchOrderData()

    // Channel A: order status changes
    const orderChannel = supabase
      .channel(`order-${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'service_orders',
          filter: `id=eq.${orderId}`,
        },
        (payload) => {
          const updated = payload.new as ServiceOrder
          setState((s) => ({ ...s, order: updated }))
          addNotification({
            type: 'info',
            title: 'Status Diperbarui',
            message: `Kendaraan kamu sekarang: ${updated.status.replace('_', ' ')}`,
          })
        }
      )
      .subscribe()

    // Channel B: new service items (mekanik menambah biaya)
    const itemChannel = supabase
      .channel(`items-${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'service_items',
          filter: `order_id=eq.${orderId}`,
        },
        (payload) => {
          const newItem = payload.new as ServiceItem
          setState((s) => ({
            ...s,
            serviceItems: [...s.serviceItems, newItem],
            pendingItems:
              newItem.approval_status === 'pending'
                ? [...s.pendingItems, newItem]
                : s.pendingItems,
          }))

          if (newItem.approval_status === 'pending') {
            addNotification({
              type: 'warning',
              title: '⚠️ Persetujuan Dibutuhkan!',
              message: `Mekanik menambahkan: ${newItem.item_name} — ${formatRupiah(newItem.unit_price)}`,
              actionLabel: 'Lihat & Setujui',
              actionPayload: { itemId: newItem.id, orderId },
            })
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'service_items',
          filter: `order_id=eq.${orderId}`,
        },
        (payload) => {
          const updated = payload.new as ServiceItem
          setState((s) => ({
            ...s,
            serviceItems: s.serviceItems.map((i) =>
              i.id === updated.id ? updated : i
            ),
            pendingItems: s.pendingItems.filter((i) => i.id !== updated.id),
          }))
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(orderChannel)
      supabase.removeChannel(itemChannel)
    }
  }, [orderId, fetchOrderData, addNotification])

  const respondToItem = useCallback(
    async (itemId: string, decision: 'approved' | 'rejected') => {
      const { error } = await supabase
        .from('service_items')
        .update({ approval_status: decision })
        .eq('id', itemId)
      if (error) throw error
    },
    []
  )

  return { ...state, respondToItem, refetch: fetchOrderData }
}
