import React from "react";
import { NavLink, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { I18nKey } from "#/i18n/declaration";
import { ConversationCard } from "./conversation-card";
import { useUserConversations } from "#/hooks/query/use-user-conversations";
import { useDeleteConversation } from "#/hooks/mutation/use-delete-conversation";
import { ConfirmDeleteModal } from "./confirm-delete-modal";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { useUpdateConversation } from "#/hooks/mutation/use-update-conversation";
import { useEndSession } from "#/hooks/use-end-session";
import { ExitConversationModal } from "./exit-conversation-modal";
import { cn } from "#/utils/utils";

interface ConversationPanelProps {
  onClose: () => void;
  embedded?: boolean; // New prop to handle embedded vs overlay mode
}

export function ConversationPanel({ onClose, embedded = false }: ConversationPanelProps) {
  const { t } = useTranslation();
  const { conversationId: cid } = useParams();
  const endSession = useEndSession();

  const [confirmDeleteModalVisible, setConfirmDeleteModalVisible] = React.useState(false);
  const [confirmExitConversationModalVisible, setConfirmExitConversationModalVisible] = React.useState(false);
  const [selectedConversationId, setSelectedConversationId] = React.useState<string | null>(null);

  const { data: conversations, isFetching, error } = useUserConversations();
  const { mutate: deleteConversation } = useDeleteConversation();
  const { mutate: updateConversation } = useUpdateConversation();

  const handleDeleteProject = (conversationId: string) => {
    setConfirmDeleteModalVisible(true);
    setSelectedConversationId(conversationId);
  };

  const handleConfirmDelete = () => {
    if (selectedConversationId) {
      deleteConversation(
        { conversationId: selectedConversationId },
        {
          onSuccess: () => {
            if (cid === selectedConversationId) {
              endSession();
            }
          },
        },
      );
    }
  };

  const handleChangeTitle = (conversationId: string, oldTitle: string, newTitle: string) => {
    if (oldTitle !== newTitle)
      updateConversation({
        id: conversationId,
        conversation: { title: newTitle },
      });
  };

  // Embedded version (for within sidebar)
  if (embedded) {
    return (
      <div className="h-full flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {isFetching && (
            <div className="flex justify-center items-center py-8">
              <LoadingSpinner size="small" />
            </div>
          )}
          
          {error && (
            <div className="flex flex-col items-center justify-center py-8 px-2">
              <p className="text-danger text-sm text-center">{error.message}</p>
            </div>
          )}
          
          {conversations?.length === 0 && !isFetching && (
            <div className="flex flex-col items-center justify-center py-8 px-2">
              <p className="text-gray-400 text-sm text-center">
                {t(I18nKey.CONVERSATION$NO_CONVERSATIONS)}
              </p>
            </div>
          )}
          
          {conversations?.map((project) => (
            <NavLink
              key={project.conversation_id}
              to={`/conversations/${project.conversation_id}`}
              onClick={onClose}
              className="block"
            >
              {({ isActive }) => (
                <div className={cn(
                  "px-2 py-1 transition-colors hover:bg-muted rounded-md mx-1 mb-0.5",
                  isActive && "bg-muted"
                )}>
                  <ConversationCard
                    isActive={isActive}
                    onDelete={() => handleDeleteProject(project.conversation_id)}
                    onChangeTitle={(title) =>
                      handleChangeTitle(project.conversation_id, project.title, title)
                    }
                    title={project.title}
                    selectedRepository={project.selected_repository}
                    lastUpdatedAt={project.last_updated_at}
                    createdAt={project.created_at}
                    status={project.status}
                    conversationId={project.conversation_id}
                    variant="sidebar"
                    showOptions={true}
                  />
                </div>
              )}
            </NavLink>
          ))}
        </div>

        {/* Modals */}
        {confirmDeleteModalVisible && (
          <ConfirmDeleteModal
            onConfirm={() => {
              handleConfirmDelete();
              setConfirmDeleteModalVisible(false);
            }}
            onCancel={() => setConfirmDeleteModalVisible(false)}
          />
        )}

        {confirmExitConversationModalVisible && (
          <ExitConversationModal
            onConfirm={() => {
              endSession();
              onClose();
            }}
            onClose={() => setConfirmExitConversationModalVisible(false)}
          />
        )}
      </div>
    );
  }

  // Original overlay version (for backward compatibility)
  return (
    <div
      data-testid="conversation-panel"
      className="w-[350px] h-full border border-neutral-700 bg-base-secondary rounded-xl overflow-y-auto absolute"
    >
      {isFetching && (
        <div className="w-full h-full absolute flex justify-center items-center">
          <LoadingSpinner size="small" />
        </div>
      )}
      {error && (
        <div className="flex flex-col items-center justify-center h-full">
          <p className="text-danger">{error.message}</p>
        </div>
      )}
      {conversations?.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full">
          <p className="text-neutral-400">
            {t(I18nKey.CONVERSATION$NO_CONVERSATIONS)}
          </p>
        </div>
      )}
      {conversations?.map((project) => (
        <NavLink
          key={project.conversation_id}
          to={`/conversations/${project.conversation_id}`}
          onClick={onClose}
        >
          {({ isActive }) => (
            <ConversationCard
              isActive={isActive}
              onDelete={() => handleDeleteProject(project.conversation_id)}
              onChangeTitle={(title) =>
                handleChangeTitle(project.conversation_id, project.title, title)
              }
              title={project.title}
              selectedRepository={project.selected_repository}
              lastUpdatedAt={project.last_updated_at}
              createdAt={project.created_at}
              status={project.status}
              conversationId={project.conversation_id}
            />
          )}
        </NavLink>
      ))}

      {confirmDeleteModalVisible && (
        <ConfirmDeleteModal
          onConfirm={() => {
            handleConfirmDelete();
            setConfirmDeleteModalVisible(false);
          }}
          onCancel={() => setConfirmDeleteModalVisible(false)}
        />
      )}

      {confirmExitConversationModalVisible && (
        <ExitConversationModal
          onConfirm={() => {
            endSession();
            onClose();
          }}
          onClose={() => setConfirmExitConversationModalVisible(false)}
        />
      )}
    </div>
  );
}