import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { NgbTooltipModule, NgbAlertModule, NgbProgressbarModule } from '@ng-bootstrap/ng-bootstrap';
import { 
  bootstrapInfoCircle, 
  bootstrapFiles, 
  bootstrapCalendar3, 
  bootstrapImage, 
  bootstrapFilm, 
  bootstrapMusicNoteBeamed, 
  bootstrapLightningChargeFill,
  bootstrapChevronDown,
  bootstrapChevronUp,
  bootstrapCheckCircleFill,
  bootstrapXCircleFill,
  bootstrapExclamationTriangleFill,
  bootstrapArrowsExpand,
  bootstrapArrowsCollapse,
  bootstrapCheck2Circle,
  bootstrapCheckAll,
  bootstrapSlashCircle,
  bootstrapSearch,
  bootstrapShieldCheck,
  bootstrapShieldExclamation,
  bootstrapCloudUpload
} from '@ng-icons/bootstrap-icons';
import regexgen from 'regexgen';
import { RegexService } from '../../services/regex-service';
import { MetadataService } from '../../services/metadata-service';
import { CommonModule } from '@angular/common';
import { CommonUtils } from '../../utils/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-date-of-filename',
  imports: [ CommonModule, FormsModule, NgIcon, NgbTooltipModule, NgbAlertModule, NgbProgressbarModule],
  templateUrl: './date-of-filename.html',
  styleUrl: './date-of-filename.scss',
  viewProviders: [provideIcons({ 
    bootstrapInfoCircle, 
    bootstrapFiles, 
    bootstrapCalendar3, 
    bootstrapImage, 
    bootstrapFilm, 
    bootstrapMusicNoteBeamed, 
    bootstrapLightningChargeFill,
    bootstrapChevronDown,
    bootstrapChevronUp,
    bootstrapCheckCircleFill,
    bootstrapXCircleFill,
    bootstrapExclamationTriangleFill,
    bootstrapArrowsExpand,
    bootstrapArrowsCollapse,
    bootstrapCheck2Circle,
    bootstrapCheckAll,
    bootstrapSlashCircle,
    bootstrapSearch,
    bootstrapShieldCheck,
    bootstrapShieldExclamation,
    bootstrapCloudUpload
  })],
  standalone: true,
  providers: [CommonUtils]
})
export class DateOfFilename implements OnInit {
  window = window as any;

  regexServ = inject(RegexService)
  metadataService = inject(MetadataService)

  progress = signal<any[]>([]);
  regexInfo: boolean = false;
  regexSource: string = '';
  supportedTags: string[] = [];
  preserveBackup: boolean = true;

  files: string[] = [];
  
  fileType: 'image' | 'video' | 'audio' = 'image';
  viewTagsColumns: string[][] = [];
  selectedTags = new Set<string>();
  maxTagsPerColumn = 5;

  datePresets = [
    { label: 'YYYY-MM-DD (e.g. 2023-12-31)', format: 'YYYY-MM-DD' },
    { label: 'YYYYMMDD (e.g. 20231231)', format: 'YYYYMMDD' },
    { label: 'YYYY-MM-DD HH:mm:ss', format: 'YYYY-MM-DD HH:mm:ss' },
    { label: 'YYYY_MM_DD', format: 'YYYY_MM_DD' }
  ];

  selectPreset(format: string) {
    this.regexSource = format;
  }

  constructor(
    public common: CommonUtils,
    private sanitizer: DomSanitizer,
  ) {
    const electronAPI = (window as any).electronAPI;
    if (electronAPI?.onMetadataProgress) {
      this.window.electronAPI.onMetadataProgress((data: any) => {
        if (data.done) {
          console.log("✅ Semua selesai");
        } else {
          const item = {
            ...data,
            success: data.success !== false,
            expanded: true
          };
          this.progress.update(prev => [...prev, item]);
        }
      });
    }
  }

  toggleExpand(item: any) {
    item.expanded = !item.expanded;
  }

  expandAll() {
    this.progress.update(list => list.map(item => ({ ...item, expanded: true })));
  }

  collapseAll() {
    this.progress.update(list => list.map(item => ({ ...item, expanded: false })));
  }

  getSuccessCount(): number {
    return this.progress().filter(i => i.success !== false).length;
  }

  getFailedCount(): number {
    return this.progress().filter(i => i.success === false).length;
  }

  ngOnInit(): void {
    this.loadTags();
  }

  manualFilesInput: string = '';
  selectedFolderPath: string = '';

  async selectFiles() {
    const filePaths: string[] = await this.window.electronAPI.pickMultipleFiles();
    if (filePaths && filePaths.length > 0) {
      this.files = filePaths;
      this.manualFilesInput = filePaths.join('\n');
    }
  }

  async selectFolder() {
    const folderPath = await this.window.electronAPI.pickFolder();
    if (folderPath) {
      this.selectedFolderPath = folderPath;
      const filePaths = await this.window.electronAPI.getFilesFromFolder(folderPath);
      this.files = filePaths;
      this.manualFilesInput = filePaths.join('\n');
    }
  }

  onManualFilesChange(value: string) {
    this.manualFilesInput = value;
    this.files = value.split('\n').map(p => p.trim()).filter(p => p.length > 0);
  }

  async startGenerate() {
    if (!this.regexSource || this.regexSource.trim() === '') {
      alert('Masukkan format tanggal terlebih dahulu.');
      return;
    }
    if (this.files.length === 0) {
      alert('Pilih file terlebih dahulu.');
      return;
    }
    if (this.selectedTags.size === 0) {
      alert('Pilih minimal satu tag metadata untuk diperbarui.');
      return;
    }

    let regexValue;
    try {
      regexValue = this.regexServ.generateDateRegex(this.regexSource);
    } catch (e) {
      alert('Format tanggal tidak valid.');
      return;
    }

    this.progress.set([]);
    await this.window.electronAPI.editedMetadata(this.files, regexValue, this.regexSource, Array.from(this.selectedTags), this.preserveBackup);
  }

  onTypeChange(type: 'image' | 'video' | 'audio') {
    this.fileType = type;
    this.supportedTags = [];
    this.viewTagsColumns = [];
    this.selectedTags.clear();
    this.loadTags();
  }

  groupByCategory = false;

  getTagCategory(tag: string): string {
    const t = tag.toLowerCase();
    if (t.includes('date') || t.includes('time') || t.includes('modify') || t.includes('create')) {
      return 'Tanggal & Waktu';
    }
    if (t.includes('gps') || t.includes('lat') || t.includes('lon') || t.includes('alt') || t.includes('direction')) {
      return 'GPS / Lokasi';
    }
    if (t.includes('make') || t.includes('model') || t.includes('serial') || t.includes('software') || t.includes('lens') || t.includes('exposure') || t.includes('aperture') || t.includes('iso') || t.includes('focal') || t.includes('whitebalance') || t.includes('flash')) {
      return 'Kamera / Sensor';
    }
    if (t.includes('width') || t.includes('height') || t.includes('size') || t.includes('duration') || t.includes('codec') || t.includes('rate') || t.includes('channel') || t.includes('mime') || t.includes('type') || t.includes('file') || t.includes('bitrate') || t.includes('rotation') || t.includes('aspect') || t.includes('samplerate') || t.includes('track') || t.includes('number')) {
      return 'Informasi Media';
    }
    return 'Deskripsi & Metadata';
  }

  getGroupedTags() {
    const groups: { [key: string]: string[] } = {};
    for (const tag of this.supportedTags) {
      const cat = this.getTagCategory(tag);
      if (!groups[cat]) {
        groups[cat] = [];
      }
      groups[cat].push(tag);
    }
    return Object.keys(groups).sort().map(cat => ({
      category: cat,
      tags: groups[cat]
    }));
  }

  loadTags() {
    this.metadataService.getSupportedTags().subscribe((tags: any) => {
      this.selectedTags.clear();
      const rawTags = tags[this.fileType] || [];
      this.supportedTags = [...rawTags].sort((a: string, b: string) => a.localeCompare(b));
    });
  }

  tagSearchQuery: string = '';
  isDraggingFiles: boolean = false;

  get filteredTags(): string[] {
    if (!this.tagSearchQuery.trim()) {
      return this.supportedTags;
    }
    const q = this.tagSearchQuery.toLowerCase().trim();
    return this.supportedTags.filter(t => t.toLowerCase().includes(q));
  }

  selectAllTags() {
    this.filteredTags.forEach(t => this.selectedTags.add(t));
  }

  deselectAllTags() {
    this.selectedTags.clear();
  }

  onDragOverFiles(event: any) {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingFiles = true;
  }

  onDragLeaveFiles(event: any) {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingFiles = false;
  }

  onDropFiles(event: any) {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingFiles = false;
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      const droppedPaths: string[] = [];
      for (let i = 0; i < event.dataTransfer.files.length; i++) {
        const file = event.dataTransfer.files[i] as any;
        if (file.path) {
          droppedPaths.push(file.path);
        }
      }
      if (droppedPaths.length > 0) {
        this.files = droppedPaths;
        this.manualFilesInput = droppedPaths.join('\n');
      }
    }
  }

  getGroupedFilteredTags() {
    const groups: { [key: string]: string[] } = {};
    for (const tag of this.filteredTags) {
      const cat = this.getTagCategory(tag);
      if (!groups[cat]) {
        groups[cat] = [];
      }
      groups[cat].push(tag);
    }
    return Object.keys(groups).sort().map(cat => ({
      category: cat,
      tags: groups[cat]
    }));
  }

  toggleTag(tag: string) {
    if (this.selectedTags.has(tag)) {
      this.selectedTags.delete(tag);
    } else {
      this.selectedTags.add(tag);
    }
  }

  getSafeUrl(filePath: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl('file://' + filePath);
  }

  fileIs(filePath: string): 'video' | 'image' | 'audio' | 'unknown' {
    return this.common.fileIs(filePath);
  }
}
