import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'
import { queryKeys } from '../api/queryKeys'
import { applyWhatsAppTabBadge, clearWhatsAppTabBadge } from '../utils/whatsappTabBadge'
import { isWaitingForConversationResponse } from '../utils/whatsappConversationTicket'
import { resolveTrustedNetwork } from '../api/gridPaging'

/** Sekme sayısı sol menüdeki WhatsApp yanıt rozetiyle aynıdır; rozet yoksa (N) yazılmaz. */
export function useWhatsAppTabUnreadBadge(enabled: boolean): void {
  const queryClient = useQueryClient()
  const waitingQuery = useQuery({
    queryKey: queryKeys.conversations.waitingReplyCount(),
    queryFn: async () => {
      const trusted = await resolveTrustedNetwork()
      if (!trusted) {
        const result = await api.getCitizenConversationsGrid({ grid: { page: 1, pageSize: 1, view: 'unread' } })
        return result.totalCount
      }
      const conversations = await api.getCitizenConversations()
      return conversations.filter(conversation => isWaitingForConversationResponse(conversation)).length
    },
    enabled,
    refetchInterval: 15_000,
    staleTime: 5_000,
  })
  const count = enabled ? (waitingQuery.data ?? 0) : 0

  useEffect(() => {
    if (!enabled) {
      clearWhatsAppTabBadge()
      return
    }
    applyWhatsAppTabBadge(count)
    return () => {
      clearWhatsAppTabBadge()
    }
  }, [count, enabled])

  useEffect(() => {
    if (!enabled) return
    const invalidate = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.waitingReplyCount() })
    }
    window.addEventListener('ccc:whatsapp-message', invalidate)
    window.addEventListener('ccc:whatsapp-active-conversation', invalidate)
    return () => {
      window.removeEventListener('ccc:whatsapp-message', invalidate)
      window.removeEventListener('ccc:whatsapp-active-conversation', invalidate)
    }
  }, [enabled, queryClient])
}
