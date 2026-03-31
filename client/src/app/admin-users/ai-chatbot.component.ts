import { Component, OnInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { AuthService } from '../../services/auth.service';

interface ChatMessage {
  role: 'user' | 'ai';
  content: string;
  time: string;
}

@Component({
  selector: 'app-ai-chatbot',
  templateUrl: './ai-chatbot.component.html',
  styleUrls: ['./ai-chatbot.component.scss']
})
export class AiChatbotComponent implements OnInit, OnDestroy {
  @ViewChild('chatMessages') messagesEl!: ElementRef;

  isOpen = false;
  inputText = '';
  isTyping = false;
  messages: ChatMessage[] = [];
  role = '';

  // Maintains conversation for context
  private conversationHistory: { role: string; content: string }[] = [];
  private readonly API_URL = 'https://api.anthropic.com/v1/messages';

  // Context-aware suggestion sets per role
  private readonly SUGGESTIONS: Record<string, string[]> = {
    PATIENT:      ['What are symptoms of flu?', 'How to book appointment?', 'When to see a doctor?', 'View my prescriptions'],
    DOCTOR:       ['Drug interaction check', 'Dosage reference', 'Differential diagnosis', 'ICD-10 lookup'],
    RECEPTIONIST: ['How to reschedule?', 'Patient registration steps', 'Schedule bulk appointments', 'Check doctor availability'],
    ADMIN:        ['System overview', 'How to approve doctors', 'User management guide', 'Generate report'],
    DEFAULT:      ['How does HMS work?', 'Getting started', 'Contact support']
  };

  private readonly SYSTEM_PROMPTS: Record<string, string> = {
    PATIENT: `You are a patient-facing healthcare assistant for HealthCare HMS. Help patients:
- Understand symptoms and when to seek care (always advise consulting a doctor for diagnosis)
- Navigate appointments: booking, rescheduling, cancellation
- Understand their prescriptions and medical records
- Explain medical terminology in simple language
- Remind them of appointment preparation tips
Be empathetic, concise, and always recommend professional medical advice for clinical questions.`,

    DOCTOR: `You are a clinical decision-support assistant for doctors at HealthCare HMS. You can:
- Provide differential diagnosis suggestions (informational only)
- Explain drug interactions, dosing guidelines, and contraindications
- Help with ICD-10 code lookups and clinical terminology
- Assist with structuring consultation notes
- Reference common clinical guidelines
Always clarify this is informational support, not a replacement for clinical judgment.`,

    RECEPTIONIST: `You are an administrative assistant for receptionists at HealthCare HMS. Help with:
- Appointment scheduling, rescheduling, and cancellation procedures
- Patient registration workflows
- Understanding appointment status meanings
- Coordinating doctor schedules
- Handling common patient inquiries
Be efficient and process-focused.`,

    ADMIN: `You are a system administrator assistant for HealthCare HMS. Help with:
- User management: creating, activating, deactivating accounts
- Doctor approval workflows
- System configuration and setup
- Generating usage statistics
- Troubleshooting common system issues
Be technical and precise.`
  };

  constructor(private auth: AuthService) {}

  ngOnInit() {
    this.role = this.auth.getRole() || 'DEFAULT';
    const userName = this.auth.getUser()?.name || 'there';
    const greeting = this.getGreeting(userName);
    this.messages.push({ role: 'ai', content: greeting, time: this.timestamp() });
  }

  ngOnDestroy() {}

  toggleChat() { this.isOpen = !this.isOpen; }
  closeChat()  { this.isOpen = false; }

  get suggestions(): string[] {
    return this.SUGGESTIONS[this.role] || this.SUGGESTIONS['DEFAULT'];
  }

  usesSuggestion(s: string) {
    this.inputText = s;
    this.sendMessage();
  }

  async sendMessage() {
    const text = this.inputText.trim();
    if (!text || this.isTyping) return;

    this.messages.push({ role: 'user', content: text, time: this.timestamp() });
    this.conversationHistory.push({ role: 'user', content: text });
    this.inputText = '';
    this.isTyping = true;
    this.scrollBottom();

    const systemPrompt = this.SYSTEM_PROMPTS[this.role] || this.SYSTEM_PROMPTS['PATIENT'];

    try {
      const res = await fetch(this.API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': '',
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 500,
          system: systemPrompt,
          messages: this.conversationHistory.slice(-10) // keep last 10 turns for context
        })
      });

      if (res.ok) {
        const data = await res.json();
        const reply: string = data.content?.[0]?.text || this.fallback(text);
        this.conversationHistory.push({ role: 'assistant', content: reply });
        this.messages.push({ role: 'ai', content: reply, time: this.timestamp() });
      } else {
        const fallback = this.fallback(text);
        this.conversationHistory.push({ role: 'assistant', content: fallback });
        this.messages.push({ role: 'ai', content: fallback, time: this.timestamp() });
      }
    } catch {
      const fallback = this.fallback(text);
      this.messages.push({ role: 'ai', content: fallback, time: this.timestamp() });
    }

    this.isTyping = false;
    this.scrollBottom();
  }

  onKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.sendMessage();
    }
  }

  // Rule-based fallback when API is unavailable
  private fallback(text: string): string {
    const t = text.toLowerCase();
    if (t.includes('book') || t.includes('appointment') || t.includes('schedule'))
      return 'To book an appointment: navigate to "Book Appointment" in the menu, search for a doctor by name or specialty, select them, choose your preferred date and time, then confirm.';
    if (t.includes('reschedule') || t.includes('change appointment'))
      return 'To reschedule: go to "My Appointments", find the appointment you need to change. Patients can cancel and rebook; receptionists can use the reschedule function directly.';
    if (t.includes('prescription') || t.includes('medicine') || t.includes('medication'))
      return 'Your prescriptions are added by your doctor after consultation. View them in "Medical Records" in your dashboard.';
    if (t.includes('headache') || t.includes('fever') || t.includes('pain') || t.includes('symptom'))
      return 'For symptom evaluation, please consult your doctor. If symptoms are severe or sudden, seek emergency care immediately. I can help you navigate to "Book Appointment" if you need to see a doctor.';
    if (t.includes('cancel'))
      return 'To cancel an appointment: go to "My Appointments", find the appointment with SCHEDULED status, and click "Cancel". You can rebook at any time.';
    if (t.includes('doctor') || t.includes('find'))
      return 'To find a doctor: go to "Book Appointment" and use the search field to filter by doctor name or specialty. Only active, approved doctors are shown.';
    if (t.includes('password') || t.includes('login'))
      return 'For login issues, ensure your username and password are correct. Passwords are case-sensitive. Contact your administrator if you need a password reset.';
    return 'I can help you navigate the HMS system, understand your health information, or answer general questions. Please describe what you need help with.';
  }

  private getGreeting(name: string): string {
    const greetings: Record<string, string> = {
      PATIENT:      `Hello! I am your healthcare assistant. I can help you book appointments, understand your medical records, or answer health questions. What can I help you with today?`,
      DOCTOR:       `Hello Doctor. I am your clinical support assistant. I can assist with drug information, diagnosis support, or system navigation. How can I help?`,
      RECEPTIONIST: `Hello! I am your administrative assistant. I can help with appointment scheduling, patient registration, or workflow questions. What do you need?`,
      ADMIN:        `Hello Administrator. I can assist with user management, system configuration, and operational questions. How can I help?`
    };
    return greetings[this.role] || 'Hello! Welcome to HealthCare HMS. How can I assist you today?';
  }

  private scrollBottom() {
    setTimeout(() => {
      if (this.messagesEl) {
        this.messagesEl.nativeElement.scrollTop = this.messagesEl.nativeElement.scrollHeight;
      }
    }, 50);
  }

  private timestamp(): string {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}