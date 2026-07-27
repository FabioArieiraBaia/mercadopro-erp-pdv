import { Injectable } from '@nestjs/common';

@Injectable()
export class HardwareService {
  getScaleWeight() {
    // Simulação de protocolo Serial Toledo / Filizola / Urano (STX + Peso + ETX)
    const weight = Number((Math.random() * 2 + 0.1).toFixed(3));
    return {
      status: 'STABLE', // STABLE, UNSTABLE, OVERLOAD
      weightKg: weight,
      tareKg: 0.0,
      netWeightKg: weight,
      unit: 'KG',
      rawSerialProtocol: `\x02${weight.toFixed(3)}\x03`,
    };
  }
}
