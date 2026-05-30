import {
  ChangeDetectionStrategy, Component, inject, signal, computed,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { DestinationService } from '../../core/services/destination.service';
import { Destination, Region } from '../../core/models/destination.model';
import { LocaleService } from '../../core/services/locale.service';
import { LocalizePipe } from '../../core/i18n/localize.pipe';
import { IconComponent, IconName } from '../../shared/icon/icon.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';

interface MapRegion {
  id: Region;
  icon: IconName;
  destinations: string[];
  color: string;
}

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [RouterLink, TranslatePipe, LocalizePipe, IconComponent, PageHeaderComponent],
  templateUrl: './map.component.html',
  styleUrl: './map.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapComponent {
  private readonly locale = inject(LocaleService);
  private readonly destSvc = inject(DestinationService);

  readonly activeRegion = signal<Region | null>(null);

  readonly regions: MapRegion[] = [
    {
      id: 'north',
      icon: 'mountain',
      color: '#1a7a4a',
      destinations: ['ha-long-bay', 'hanoi', 'sapa', 'ninh-binh', 'ha-giang'],
    },
    {
      id: 'central',
      icon: 'landmark',
      color: '#c9a227',
      destinations: ['hoi-an', 'da-nang', 'hue', 'phong-nha', 'mui-ne'],
    },
    {
      id: 'south',
      icon: 'palmtree',
      color: '#e74c3c',
      destinations: ['ho-chi-minh-city', 'phu-quoc', 'da-lat', 'can-tho', 'con-dao'],
    },
  ];

  readonly destinationsForPanel = computed(() => {
    this.locale.currentLang();
    const region = this.activeRegion();
    return region ? this.destSvc.getByRegion(region) : [];
  });

  regionKey(id: Region): string {
    return `mapRegion.${id}`;
  }

  selectRegion(r: Region | null): void {
    this.activeRegion.set(r);
  }
}
