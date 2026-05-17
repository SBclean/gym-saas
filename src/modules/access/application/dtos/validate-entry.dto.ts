import { IsString, IsIn, IsOptional } from 'class-validator';
import { AccessResult } from '../../domain/entities/access-result.entity';

export class ValidateEntryInputDto {
  @IsString()
  barcodeCode: string;

  @IsIn(['barcode', 'manual'])
  @IsOptional()
  method?: 'barcode' | 'manual' = 'barcode';
}

export class ValidateEntryOutputDto {
  granted: boolean;
  memberName?: string;
  photoUrl?: string;
  denialReason?: string;
  checkedInAt: Date;

  static fromAccessResult(result: AccessResult): ValidateEntryOutputDto {
    const dto = new ValidateEntryOutputDto();
    dto.granted = result.granted;
    dto.memberName = result.memberName;
    dto.photoUrl = result.photoUrl;
    dto.denialReason = result.denialReason;
    dto.checkedInAt = result.checkedInAt;
    return dto;
  }
}
