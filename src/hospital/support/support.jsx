import { useMemo, useState } from 'react';
import { useHospital } from '../../shared/hooks/useHospital';
import {
  HELP_ARTICLES,
  SEARCH_SUGGESTION_ROUTE_MAP,
} from '../../shared/services/hospitalSupportContentService';
import HelpSupportHeader from './components/HelpSupportHeader';
import HelpSearch from './components/HelpSearch';
import SupportCategories from './components/SupportCategories';
import FAQSection from './components/FAQSection';
import KnowledgeBase from './components/KnowledgeBase';
import HelpArticleDetails from './components/HelpArticleDetails';
import GuidedHelp from './components/GuidedHelp';
import SupportTicketSection from './components/SupportTicketSection';
import CreateSupportTicketModal from './components/CreateSupportTicketModal';
import MySupportTickets from './components/MySupportTickets';
import TicketDetails from './components/TicketDetails';
import ContactSupport from './components/ContactSupport';
import SystemStatus from './components/SystemStatus';
import SupportFeedback from './components/SupportFeedback';
import '../../shared/components/cards/cards.css';
import './support.css';

const Support = () => {
  const {
    hospitalProfile,
    tickets,
    addSupportTicket,
    replyToSupportTicket,
    closeSupportTicket,
    supportContactConfig,
    updateSupportContactConfig,
    submitSupportFeedback,
    showToast,
  } = useHospital();

  const [selectedKbCategory, setSelectedKbCategory] = useState('All');
  const [activeArticle, setActiveArticle] = useState(null);
  const [focusedFaqId, setFocusedFaqId] = useState(null);
  const [activeGuideId, setActiveGuideId] = useState(null);

  const [createTicketOpen, setCreateTicketOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  const selectedTicket = useMemo(
    () =>
      tickets.find(
        (t) => t.ticketId === selectedTicketId || t.id === selectedTicketId
      ) || null,
    [tickets, selectedTicketId]
  );

  const scrollToSection = (id) => {
    if (typeof document !== 'undefined') {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenArticleById = (articleId) => {
    const found = HELP_ARTICLES.find((a) => a.id === articleId);
    if (found) setActiveArticle(found);
  };

  const handlePopularTopic = (topic) => {
    const target = SEARCH_SUGGESTION_ROUTE_MAP[topic];
    if (target) {
      setSelectedKbCategory(target.category);
      const art = HELP_ARTICLES.find((a) => a.id === target.articleId);
      if (art) setActiveArticle(art);
    }
  };

  return (
    <div className="hp-support-page">
      <HelpSupportHeader
        ticketCount={tickets.length}
        businessHours={supportContactConfig?.businessHours}
        onJumpToTickets={() => scrollToSection('my-tickets-section')}
        onJumpToContact={() => scrollToSection('contact-support-section')}
        onOpenCreateTicket={() => setCreateTicketOpen(true)}
      />

      <HelpSearch
        onSelectArticle={(art) => setActiveArticle(art)}
        onSelectFaq={(faq) => {
          setFocusedFaqId(faq.id);
          scrollToSection('faq-section');
        }}
        onSelectGuide={(guide) => {
          setActiveGuideId(guide.id);
          scrollToSection('guided-help-section');
        }}
        onSelectPopularTopic={handlePopularTopic}
      />

      <SupportCategories
        selectedCategory={selectedKbCategory}
        onSelectCategory={(cat) => {
          setSelectedKbCategory(cat);
          scrollToSection('kb-section');
        }}
      />

      <GuidedHelp activeGuideId={activeGuideId} />

      <FAQSection
        focusedFaqId={focusedFaqId}
        onClearFocusedFaq={() => setFocusedFaqId(null)}
        onOpenArticleById={handleOpenArticleById}
        onShowToast={showToast}
      />

      <KnowledgeBase
        selectedCategory={selectedKbCategory}
        onSelectCategory={setSelectedKbCategory}
        onReadArticle={(art) => setActiveArticle(art)}
      />

      <SupportTicketSection onOpenCreateTicket={() => setCreateTicketOpen(true)} />

      <MySupportTickets
        tickets={tickets}
        onOpenCreateTicket={() => setCreateTicketOpen(true)}
        onViewTicket={(tkt) => setSelectedTicketId(tkt.ticketId || tkt.id)}
        onCloseTicket={closeSupportTicket}
      />

      <ContactSupport
        contactConfig={supportContactConfig}
        onUpdateConfig={updateSupportContactConfig}
      />

      <SystemStatus />

      <SupportFeedback onSubmitFeedback={submitSupportFeedback} />

      {/* Knowledge Base Article Reader Modal */}
      <HelpArticleDetails
        article={activeArticle}
        isOpen={Boolean(activeArticle)}
        onClose={() => setActiveArticle(null)}
        onSelectRelated={(rel) => setActiveArticle(rel)}
        onShowToast={showToast}
      />

      {/* Create Support Ticket Modal */}
      <CreateSupportTicketModal
        isOpen={createTicketOpen}
        onClose={() => setCreateTicketOpen(false)}
        existingTickets={tickets}
        hospitalProfile={hospitalProfile}
        onSubmitTicket={addSupportTicket}
      />

      {/* Ticket Details & Conversation Drawer/Modal */}
      <TicketDetails
        ticket={selectedTicket}
        isOpen={Boolean(selectedTicket)}
        onClose={() => setSelectedTicketId(null)}
        onSendReply={replyToSupportTicket}
        onCloseTicket={closeSupportTicket}
      />
    </div>
  );
};

export default Support;
