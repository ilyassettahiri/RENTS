'use client';

import { useState, useEffect, useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { initializeEcho } from 'src/utils/echo';

import CrudService from "src/services/cruds-service";
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { paths as getPaths } from 'src/routes/paths';
import { useRouter, useSearchParams } from 'src/routes/hooks';
import { useBoolean } from 'src/hooks/use-boolean';
import { EmptyContent } from 'src/components/empty-content';
import { useCollapseNav } from 'src/sections/chat/hooks/use-collapse-nav';
import { formatISO } from 'date-fns';
import { uuidv4 } from 'src/utils/uuidv4';

import { Layout } from 'src/sections/chat/layout';
import { ChatNav } from 'src/sections/chat/chat-nav';
import { ChatRoom } from 'src/sections/chat/chat-room';
import { ChatHeaderCompose } from 'src/sections/chat/chat-header-compose';
import { ChatMessageList } from 'src/sections/chat/chat-message-list';
import { ChatMessageInput } from 'src/sections/chat/chat-message-input';
import { ChatHeaderDetail } from 'src/sections/chat/chat-header-detail';

// ----------------------------------------------------------------------

export default function DashboardChatPage() {


  const { i18n } = useTranslation();
  const paths = useMemo(() => getPaths(i18n.language), [i18n.language]);

  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const [recipients, setRecipients] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [currentSender, setCurrentSender] = useState([]);
  const [authuser, setAuthuser] = useState([]);


  const userID = searchParams.get('userID');
  const selectedConversationId = searchParams.get('id') || '';

  const roomNav = useCollapseNav(true);
  const conversationsNav = useCollapseNav();

  const [message, setMessage] = useState('');



    // Fetch all conversations
    const { data: conversationList, isLoading: isConversationsLoading, error: conversationsError } = useQuery({
      queryKey: ['conversations'],
      queryFn: () => CrudService.getConversations().then((res) => res.data.map((conv) => conv.attributes)),
      onError: (error) => {
        console.error('Failed to fetch conversations:', error);
      },
    });

    // Fetch current conversation by user ID
    const { data: userConversation, isLoading: isUserConversationLoading, error: userConversationError } = useQuery({
      queryKey: ['conversation', userID],
      queryFn: () => CrudService.checkConversation(userID),
      enabled: !!userID,
      onError: (error) => {
        console.error('Failed to fetch conversation:', error);
      },
    });



    // Fetch selected conversation by conversation ID
    const { data: currentConversation, isLoading: isConversationDetailLoading, error: conversationDetailError } = useQuery({
      queryKey: ['conversationDetail', selectedConversationId],
      queryFn: () => CrudService.getConversation(selectedConversationId).then((res) => res.data.attributes),
      enabled: !!selectedConversationId,
      onError: (error) => {
        console.error('Failed to fetch conversation detail:', error);
      },
    });



    useEffect(() => {
      if (!selectedConversationId) {
        return undefined; // Explicitly return undefined when no conversation is selected
      }

      const echo = initializeEcho(); // Initialize Echo if authToken exists
      if (!echo) {
        console.log('Echo not initialized due to missing auth token.');
        return undefined; // Explicitly return undefined when Echo is not initialized
      }

      const channel = echo.private(`chat.${selectedConversationId}`);

      channel.listen('.message.sent', (event) => {

        const newMessage = event.message;

        // Update the messages dynamically
        queryClient.setQueryData(['conversationDetail', selectedConversationId], (prev) => ({
          ...prev,
          messages: [...(prev?.messages || []), event.message],
        }));



        queryClient.setQueryData(['conversations'], (prevConversations = []) =>
          prevConversations.map((conversation) => {
            if (conversation.id === newMessage.conversation_id) {
              const unreadCount = conversation.id === selectedConversationId
                ? conversation.unreadCount
                : (conversation.unreadCount || 0) + 1;

              return {
                ...conversation,
                messages: [...(conversation.messages || []), newMessage],
                unreadCount,
              };
            }
            return conversation;
          })
        );



      });




      channel.error((err) => {
        console.error('Channel error:', err);
      });

      return () => {
        channel.stopListening('.message.sent');
        console.log(`Stopped listening on chat.${selectedConversationId}`);
      };
    }, [selectedConversationId, queryClient]);



    // Update recipients and sender after fetching conversations
    useEffect(() => {
      if (conversationList) {
        const receivers = conversationList.map((conversation) => conversation.receiver);
        setRecipients(receivers);

        const sender = conversationList[0]?.sender;
        setCurrentSender(sender);
        setAuthuser(conversationList[0]?.authuser);
      }
    }, [conversationList]);



    useEffect(() => {
      if (userConversation?.data?.id) {
        // Correctly access the receiver and redirect
        setParticipants(userConversation.data.attributes.receiver);
        setAuthuser(userConversation.data.attributes.authuser);

        router.push(`${paths.eCommerce.chat}?id=${userConversation.data.id}`);
      } else if (userConversation) {
        // Handle the case when there is no conversation but user data exists
        setParticipants([userConversation.data.attributes]);
      }
    }, [userConversation, router, paths.eCommerce.chat]);



    // Update participants and sender after fetching selected conversation
    useEffect(() => {
      if (currentConversation) {
        setParticipants(currentConversation.receiver);
        setCurrentSender(currentConversation.sender);
        setAuthuser(currentConversation.authuser);
      }
    }, [currentConversation]);





  const handleConversationClick = (conversationData) => {

    setParticipants(conversationData.receiver);
    setAuthuser(conversationData.authuser);

  };



  const handleAddRecipients = useCallback((selected) => {
    setRecipients(selected);
  }, []);



  const handleSendMessage = useCallback(async () => {
    if (!message) return;


    try {
      const messageData = {
        id: uuidv4(),
        attachments: [],
        body: message,
        contentType: 'text',
        createdAt: formatISO(new Date()), // Current time
        sender_id: authuser.id,
      };

      if (selectedConversationId) {
        // Send message to the existing conversation
        await CrudService.sendMessage(messageData, selectedConversationId);
      } else if (recipients.length > 0) {
        // Create a new conversation if one doesn't exist
        const conversationData = {
          id: uuidv4(),
          messages: [messageData],
          participants: recipients,
          type: recipients.length > 1 ? 'GROUP' : 'ONE_TO_ONE',
        };




        const response = await CrudService.createConversation(conversationData, recipients[0].id);


        const newConversation = response.data;


        const newConversationId = response.data.id;



        queryClient.setQueryData(['conversations'], (prevConversations = []) => [
          ...prevConversations,
          {
            ...newConversation.attributes, // Include new conversation attributes
            id: newConversation.id,        // Add the ID
            messages: [messageData],       // Initialize messages with the new message
          },
        ]);

        // Redirect to the new conversation
        router.push(`${paths.eCommerce.chat}?id=${newConversationId}`);
      }

      setMessage(''); // Clear input
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  }, [message, authuser.id, queryClient, recipients, selectedConversationId, router, paths.eCommerce.chat]);



    // Memoized values for conversations, participants, and sender
    const memoizedData = useMemo(() => {
      if (!conversationList) return { filteredConversations: [], participants: [], sender: null };

      const filteredConversations = conversationList.filter((conv) => conv.messages.length > 0);
      const allParticipants = filteredConversations.map((conv) => conv.receiver);
      const mainSender = filteredConversations[0]?.sender || null;

      return { filteredConversations, participants: allParticipants, sender: mainSender };
    }, [conversationList]);


  return (
    <>
      <Typography variant="h5" sx={{ mb: 3 }}>
      {t('Chat')}
      </Typography>

      <Layout
        sx={{
          minHeight: 0,
          flex: '1 1 0',
          borderRadius: 2,
          position: 'relative',
          bgcolor: 'background.paper',
          boxShadow: (theme) => theme.customShadows.card,
        }}
        slots={{
          header: selectedConversationId ? (
            <ChatHeaderDetail
              collapseNav={roomNav}
              participants={[participants]}
              loading={isConversationDetailLoading}
            />
          ) : (
            <ChatHeaderCompose contacts={participants} onAddRecipients={handleAddRecipients} />
          ),

          nav: (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                height: '70vh',
                overflow: 'hidden',
              }}
            >
              <ChatNav
                contacts={recipients}
                conversations={memoizedData.filteredConversations}
                sender={memoizedData.sender}
                selectedConversationId={selectedConversationId}
                collapseNav={conversationsNav}
                onConversationClick={handleConversationClick}
                loading={isConversationsLoading}

              />
            </Box>
          ),
          main: (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                height: '70vh',
                overflow: 'hidden',
              }}
            >
              {selectedConversationId ? (
                <ChatMessageList
                  messages={currentConversation?.messages ?? []}
                  participants={[participants]}
                  sender={currentSender}
                  authuser={authuser}

                  loading={isConversationDetailLoading}

                />
              ) : (
                <EmptyContent
                  imgUrl={`${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/empty/ic-chat-active.svg`}
                  title="Good morning!"
                  description="Write something awesome..."
                />
              )}

              <ChatMessageInput
                disabled={!recipients.length && !selectedConversationId}

                message={message}
                setMessage={setMessage}
                handleSendMessage={handleSendMessage} // Pass as a prop
              />
            </Box>
          ),

          details: selectedConversationId && (
            <ChatRoom
              collapseNav={roomNav}
              participants={participants}
              messages={currentConversation?.messages ?? []}
              loading={isConversationDetailLoading}

            />
          ),
        }}
      />
    </>
  );
}
