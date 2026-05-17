// Interface Adapters — Controller (Step 1/2 in diagram)
// Translates HTTP → InputDto → UseCase → OutputDto → HTTP response
// This is as thin as possible. Zero business logic here.

import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { ValidateEntryUseCase } from '../../application/use-cases/validate-entry.use-case';
import {
  ValidateEntryInputDto,
  ValidateEntryOutputDto,
} from '../../application/dtos/validate-entry.dto';

@Controller('access')
export class AccessController {
  constructor(
    // Step 2: Controller depends on the use case (Input Boundary)
    private readonly validateEntryUseCase: ValidateEntryUseCase,
  ) {}

  // POST /access/scan
  // Called by the door scanner hardware or front desk manual check-in
  @Post('scan')
  @HttpCode(HttpStatus.OK)
  async scan(
    @Body() body: ValidateEntryInputDto,
  ): Promise<ValidateEntryOutputDto> {
    // Step 2: Build Input Data from HTTP body
    const input = new ValidateEntryInputDto();
    input.barcodeCode = body.barcodeCode;
    input.method = body.method ?? 'barcode';

    // Step 5: Call the use case
    const result = await this.validateEntryUseCase.execute(input);

    // Step 7: Present the Output Data as a View Model for the scanner screen
    return ValidateEntryOutputDto.fromAccessResult(result);
  }
}
