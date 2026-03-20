import { Component, ViewChild, ElementRef, AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { environment } from '../../../environments/environment';

interface ChatMessage {
  text: string;
  isUser: boolean;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSlideToggleModule
  ],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss']
})
export class ChatComponent implements AfterViewChecked {

  messages: ChatMessage[] = [];
  userInput: string = '';
  isLoading: boolean = false;
  isStreaming: boolean = false;
  useStreaming: boolean = true; // Default to streaming mode
  
  private chatApiUrl = `${environment.apiBaseUrl}/chat/ask`;
  private streamApiUrl = `${environment.apiBaseUrl}/chat/stream`;

  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {
    console.log('Chat component initialized.');
    console.log('Regular API URL:', this.chatApiUrl);
    console.log('Streaming API URL:', this.streamApiUrl);
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  // FIXED: Main send message method with strict separation
  async sendMessage() {
    const query = this.userInput.trim();
    if (!query || this.isLoading || this.isStreaming) return;

    console.log('=== SENDING MESSAGE ===');
    console.log('Query:', query);
    console.log('Streaming enabled:', this.useStreaming);

    // Push user message
    this.messages.push({ text: query, isUser: true });
    this.userInput = '';
    this.isLoading = true;

    try {
      // STRICT SEPARATION - NO MIXING
      if (this.useStreaming) {
        console.log('🔄 Calling STREAM endpoint');
        await this.sendStreamingRequest(query);
      } else {
        console.log('📝 Calling REGULAR endpoint');
        await this.sendRegularRequest(query);
      }
    } catch (error) {
      console.error('Error in sendMessage:', error);
      this.messages.push({
        text: 'Something went wrong. Please try again.',
        isUser: false
      });
    }

    this.isLoading = false;
  }

  // FIXED: Streaming request method with proper token handling
  private async sendStreamingRequest(query: string): Promise<void> {
    console.log('=== CALLING STREAM ENDPOINT ===');
    this.isStreaming = true;
    this.isLoading = false; // Clear loading since we're now streaming
    
    // Add bot message that will be filled gradually
    this.messages.push({ text: 'Thinking...', isUser: false });
    const botMessageIndex = this.messages.length - 1;
    this.cdr.detectChanges();

    try {
      // FIX 1: Get token from localStorage
      const token = localStorage.getItem('token');
      console.log('Using token:', token ? 'Present' : 'Missing');
      
      console.log('Streaming endpoint:', this.streamApiUrl);

      const response = await fetch(this.streamApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` // ✅ FIXED: Proper token attachment
        },
        body: JSON.stringify({ query })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      if (!response.body) {
        throw new Error('No response body');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let botMessage = '';
      let isFirstChunk = true;

      const read = async (): Promise<void> => {
        try {
          const { done, value } = await reader.read();
          
          if (done) {
            console.log('=== STREAM COMPLETE ===');
            this.isStreaming = false;
            this.cdr.detectChanges();
            return;
          }

          const chunk = decoder.decode(value, { stream: true });
          console.log('Received chunk:', chunk);

          // Clear "Thinking..." on first real chunk
          if (isFirstChunk && chunk.trim()) {
            botMessage = ''; // Reset accumulator
            this.messages[botMessageIndex].text = ''; // Clear UI immediately
            isFirstChunk = false;
          }

          botMessage += chunk;
          this.messages[botMessageIndex].text = botMessage;
          this.cdr.detectChanges();

          // Continue reading
          await read();
        } catch (error) {
          console.error('Stream reading error:', error);
          this.messages[botMessageIndex].text = 'Error reading stream response.';
          this.isStreaming = false;
          this.cdr.detectChanges();
          throw error;
        }
      };

      await read();

    } catch (error) {
      console.error('=== STREAMING ERROR ===');
      console.error('Error:', error);
      
      this.messages[botMessageIndex].text = 'Streaming failed. Falling back to regular mode...';
      this.isStreaming = false;
      this.cdr.detectChanges();
      
      // OPTIONAL: Fallback to regular request only if streaming fails
      setTimeout(async () => {
        this.messages.pop(); // Remove the error message
        console.log('🔄 Streaming failed, falling back to regular mode');
        await this.sendRegularRequest(query);
      }, 1000);
      
      throw error;
    }
  }

  // FIXED: Regular request method with proper async handling
  private async sendRegularRequest(query: string): Promise<void> {
    console.log('=== CALLING REGULAR ENDPOINT ===');
    
    console.log('API endpoint:', this.chatApiUrl);

    return new Promise((resolve, reject) => {
      this.http.post<any>(this.chatApiUrl, { query }).subscribe({
        next: (res) => {
          console.log('=== RESPONSE RECEIVED ===');
          console.log('Full response object:', res);
          
          // Try multiple property names
          let responseText = '';
          if (res.response) {
            responseText = res.response;
          } else if (res.Response) {
            responseText = res.Response;
          } else if (res.data) {
            responseText = res.data;
          } else if (res.message) {
            responseText = res.message;
          } else if (typeof res === 'string') {
            responseText = res;
          } else {
            responseText = JSON.stringify(res);
          }
          
          if (!responseText) {
            responseText = 'No response received.';
          }
          
          console.log('Final response text to display:', responseText);
          
          this.messages.push({
            text: responseText,
            isUser: false
          });
          
          this.cdr.detectChanges();
          resolve();
        },
        error: (error) => {
          console.error('=== API ERROR ===');
          console.error('Error:', error);
          
          this.messages.push({
            text: 'Error connecting to AI service.',
            isUser: false
          });
          this.cdr.detectChanges();
          reject(error);
        }
      });
    });
  }

  handleKey(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.sendMessage();
    }
  }

  // Toggle between streaming and regular mode
  toggleStreamingMode() {
    console.log('=== TOGGLE CHANGED ===');
    console.log('Previous streaming mode:', this.useStreaming);
    // Note: ngModel already updates useStreaming, so we don't need to toggle manually
    console.log('New streaming mode:', this.useStreaming);
  }

  // REMOVED: getAuthToken method - using direct localStorage access instead

  private scrollToBottom() {
    try {
      this.scrollContainer.nativeElement.scrollTop =
        this.scrollContainer.nativeElement.scrollHeight;
    } catch {}
  }
}