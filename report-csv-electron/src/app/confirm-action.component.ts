import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-confirm-action',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './confirm-action.html'
})
export class ConfirmActionComponent {
  @Input() title = 'Confirm action';
  @Input() message = 'Are you sure?';
  @Input() confirmLabel = 'Confirm';
  @Input() acknowledgment =
    'I understand this action is irreversible and permanently deletes the data';
  @Input() requireAcknowledgment = true;

  agreed = false;

  constructor(public activeModal: NgbActiveModal) {}

  get canConfirm(): boolean {
    return !this.requireAcknowledgment || this.agreed;
  }

  confirm(): void {
    if (this.canConfirm) {
      this.activeModal.close(true);
    }
  }
}