
export class DataView {
  source: DataViewDetail;
  target: DataViewDetail;

  constructor(source: DataViewDetail, target: DataViewDetail) {
    this.source = source;
    this.target = target;
  }
}

export class DataViewDetail {
  file: any;
  dataBefore: any[];
  dataAfter: any[];
  imageBase64: string;
  
  constructor(file: any, imageBase64: string, dataBefore: any[], dataAfter: any[]) {
    this.file = file;
    this.imageBase64 = imageBase64;
    this.dataBefore = dataBefore;
    this.dataAfter = dataAfter
  }

}

export class DataViewMetadata {
  
  CreateDate: string;
  ModifyDate: string;
  MediaCreateDate: string;
  TrackCreateDate: string;
  TrackModifyDate: string;
  FileModifyDate: string;
  FileCreateDate: string;


  constructor() {
    this.CreateDate = "";
    this.ModifyDate = "";
    this.MediaCreateDate = "";
    this.TrackCreateDate = "";
    this.TrackModifyDate = "";
    this.FileModifyDate = "";
    this.FileCreateDate = "";
  }
}