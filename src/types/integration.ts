
export interface Integration {
  id: string;
  name: string;
  description: string | null;
  category: string;
  icon_url: string | null;
  provider_name: string;
  config_schema: any;
  is_featured: boolean;
  pricing_model: string | null;
  rating: number | null;
  install_count: number;
  created_at: string;
  updated_at: string;
}

export interface UserIntegration {
  id: string;
  integration_id: string;
  config: any;
  is_active: boolean;
  installed_at: string;
  integration?: Integration;
}
