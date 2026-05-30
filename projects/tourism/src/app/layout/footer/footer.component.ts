import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { IconComponent } from '../../shared/icon/icon.component';

interface IssueEntry {
  vol: string;
  no: string;       // roman numeral
  seasonVi: string;
  seasonEn: string;
  year: number;
}

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, TranslatePipe, IconComponent],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  readonly year = new Date().getFullYear();

  /** Past issues archive — decorative timeline showing the 6 most recent
   *  "issues" of Khám Phá Quarterly, derived from the current date so it
   *  stays current. Each issue = one month, like a real periodical. */
  readonly pastIssues: IssueEntry[] = this.buildIssues(6);

  private buildIssues(count: number): IssueEntry[] {
    const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    const seasonsVi = ['Đông','Đông','Xuân','Xuân','Xuân','Hạ','Hạ','Hạ','Thu','Thu','Thu','Đông'];
    const seasonsEn = ['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter'];
    const now = new Date();
    const items: IssueEntry[] = [];
    // Skip the current month (= current issue, shown in masthead) — start one back
    for (let i = 1; i <= count; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.getMonth();
      items.push({
        vol: String(Math.max(d.getFullYear() - 2025, 1)).padStart(2, '0'),
        no: roman[m],
        seasonVi: seasonsVi[m],
        seasonEn: seasonsEn[m],
        year: d.getFullYear(),
      });
    }
    return items;
  }
}
