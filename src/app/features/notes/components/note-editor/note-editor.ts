import { Component, input, output } from '@angular/core';
import { Note } from '../../../../core/models/note.model';

@Component({
  selector: 'app-note-editor',
  imports: [],
  templateUrl: './note-editor.html',
  styleUrl: './note-editor.css',
})
export class NoteEditor {
  note = input<Note | null>(null);
  saveRequested = output<void>();
  noteChange = output<Partial<Note>>();

  updateTitle(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
  
    this.noteChange.emit({
      title: inputElement.value,
    });
  }
  
  updateContent(event: Event): void {
    const textareaElement = event.target as HTMLTextAreaElement;
  
    this.noteChange.emit({
      content: textareaElement.value,
    });
  }
}
