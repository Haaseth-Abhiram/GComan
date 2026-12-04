/** Admin → Notifications: send messages, scheduled reminders, and what you sent. */
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageComposer, SentList } from '@/portal/components/Notifications';
import RemindersTab from '@/components/admin/RemindersTab';
import { Hero } from '@/portal/theme/ui';

const NotificationsAdmin = () => (
  <div className="space-y-6">
    <Hero eyebrow="HR Portal" title="Notification Management" subtitle="Send a message to employees, set the automatic reminders, and see how many have read your messages." />
    <Tabs defaultValue="send" className="space-y-4">
      <TabsList>
        <TabsTrigger value="send">Send message</TabsTrigger>
        <TabsTrigger value="reminders">Reminders</TabsTrigger>
        <TabsTrigger value="sent">Sent</TabsTrigger>
      </TabsList>
      <TabsContent value="send"><MessageComposer /></TabsContent>
      <TabsContent value="reminders"><RemindersTab /></TabsContent>
      <TabsContent value="sent"><SentList /></TabsContent>
    </Tabs>
  </div>
);

export default NotificationsAdmin;
