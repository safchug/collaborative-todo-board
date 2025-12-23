import { Controller, Get } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Controller("health")
export class HealthController {
  constructor(private configService: ConfigService) {}

  @Get()
  healthCheck() {
    return {
      status: "ok",
      service: "board-service",
      timestamp: new Date().toISOString(),
      environment: this.configService.get("NODE_ENV", "development"),
    };
  }

  @Get("ready")
  readinessCheck() {
    return {
      status: "ready",
      database: "connected",
      timestamp: new Date().toISOString(),
    };
  }
}
