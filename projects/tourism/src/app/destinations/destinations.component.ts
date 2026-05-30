import {
  ChangeDetectionStrategy, Component, inject, signal, OnInit, computed,
} from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { DestinationService } from '../core/services/destination.service';
import { SeoService } from '../core/services/seo.service';
import { Destination, DestinationType, Region } from '../core/models/destination.model';
import { AdBannerComponent } from '../shared/ad-banner/ad-banner.component';
import { LocaleService } from '../core/services/locale.service';
import { LocalizePipe } from '../core/i18n/localize.pipe';
import { IconComponent, IconName } from '../shared/icon/icon.component';
import { PageHeaderComponent, BreadcrumbItem } from '../shared/page-header/page-header.component';

@Component({
  selector: 'app-destinations',
  standalone: true,
  imports: [RouterLink, FormsModule, AdBannerComponent, TranslatePipe, LocalizePipe, IconComponent, PageHeaderComponent],
  templateUrl: './destinations.component.html',
  styleUrl: './destinations.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DestinationsComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly locale = inject(LocaleService);
  private readonly svc = inject(DestinationService);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);

  readonly search = signal('');
  readonly regionFilter = signal<Region | ''>('');
  readonly typeFilter = signal<DestinationType | ''>('');

  readonly filtered = computed(() => {
    this.locale.currentLang();
    return this.svc.filter({
      region: this.regionFilter() || undefined,
      type: this.typeFilter() || undefined,
      search: this.search() || undefined,
    });
  });

  readonly regions: { value: Region | ''; labelKey: string }[] = [
    { value: '', labelKey: 'common.allRegions' },
    { value: 'north', labelKey: 'destinations.filterRegionNorth' },
    { value: 'central', labelKey: 'destinations.filterRegionCentral' },
    { value: 'south', labelKey: 'destinations.filterRegionSouth' },
  ];

  readonly breadcrumb: BreadcrumbItem[] = [
    { label: 'common.home', keyed: true, link: '/' },
    { label: 'nav.destinations', keyed: true },
  ];

  readonly types: { value: DestinationType | ''; labelKey: string }[] = [
    { value: '', labelKey: 'common.allTypes' },
    { value: 'beach', labelKey: 'destinations.filterBeach' },
    { value: 'mountain', labelKey: 'destinations.filterMountain' },
    { value: 'city', labelKey: 'destinations.filterCity' },
    { value: 'cultural', labelKey: 'destinations.filterCulture' },
    { value: 'nature', labelKey: 'destinations.filterNature' },
    { value: 'island', labelKey: 'destinations.filterIsland' },
  ];

  ngOnInit(): void {
    this.applyDestinationsSeo();
    this.translate.onLangChange.subscribe(() => this.applyDestinationsSeo());
    this.route.queryParams.subscribe(p => {
      if (p['region']) this.regionFilter.set(p['region']);
      if (p['type']) this.typeFilter.set(p['type']);
      if (p['search']) this.search.set(p['search']);
    });
  }

  private applyDestinationsSeo(): void {
    this.translate.get(['seo.destinationsTitle', 'seo.destinationsDesc']).subscribe(t => {
      this.seo.update({
        title: t['seo.destinationsTitle'],
        description: t['seo.destinationsDesc'],
      });
    });
  }

  regionLabelKey(region: string): string {
    const m: Record<string, string> = {
      north: 'mapRegion.north',
      central: 'mapRegion.central',
      south: 'mapRegion.south',
    };
    return m[region] ?? region;
  }

  getTypeIcon(type: DestinationType): IconName {
    const icons: Record<DestinationType, IconName> = {
      beach: 'waves',
      mountain: 'mountain',
      city: 'building',
      cultural: 'landmark',
      nature: 'leaf',
      island: 'palmtree',
    };
    return icons[type] ?? 'map-pin';
  }
}
