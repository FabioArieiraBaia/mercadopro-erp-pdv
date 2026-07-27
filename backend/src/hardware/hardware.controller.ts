import { Controller, Get } from '@nestjs/common';

@Controller('hardware')
export class HardwareController {
  
  @Get('scale/read')
  async readScale() {
    // Simulates reading from a serial scale
    const simulatedWeight = (Math.random() * 5).toFixed(3);
    return {
      status: 'connected',
      port: 'COM1',
      weight: parseFloat(simulatedWeight),
      unit: 'KG',
      timestamp: new Date().toISOString()
    };
  }
}
